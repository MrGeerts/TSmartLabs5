#!/usr/bin/env python3
"""Development preview: no stale cache and automatically reloads after edits.
Only used for the Arena preview, not part of the published static website.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import hashlib, json, os, subprocess

BASE = Path(__file__).resolve().parent
ROOT = (BASE / 'voltlab').resolve()
GENERATOR = BASE / 'create_dashboard_index.py'
WATCH = {'.html', '.css', '.js', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.pdf'}
os.chdir(ROOT)

# Keep the package-root entry redirected to the canonical dashboard.
_last_dashboard_stamp = None
def refresh_root_dashboard():
    global _last_dashboard_stamp
    files = [ROOT / 'index.html', ROOT / 'style.css', ROOT / 'app.js']
    stamp = tuple((p.stat().st_mtime_ns, p.stat().st_size) for p in files)
    if stamp != _last_dashboard_stamp:
        subprocess.run(['python3', str(GENERATOR)], check=True, stdout=subprocess.DEVNULL)
        _last_dashboard_stamp = stamp

def revision():
    try:
        refresh_root_dashboard()
    except Exception as e:  # nooit de live-update laten vastlopen
        print('Dashboard-index niet bijgewerkt:', e, flush=True)
    h = hashlib.sha256()
    for p in sorted(ROOT.rglob('*')):
        if p.is_file() and p.suffix.lower() in WATCH:
            try:
                s = p.stat()
                h.update(str(p.relative_to(ROOT)).encode())
                h.update(f'{s.st_mtime_ns}:{s.st_size}'.encode())
            except FileNotFoundError:
                continue
    return h.hexdigest()[:20]

CLIENT = b'''(()=>{let version=null,busy=false,pending=false;const KEY='tsm-preview-restore';
function navButtons(){return [...document.querySelectorAll('nav button')]}
function remember(){try{const b=navButtons(),i=b.findIndex(x=>x.classList.contains('active'));sessionStorage.setItem(KEY,JSON.stringify({path:location.pathname,nav:i,y:window.scrollY}))}catch(e){}}
function restore(){let s;try{s=JSON.parse(sessionStorage.getItem(KEY)||'null');sessionStorage.removeItem(KEY)}catch(e){}if(!s||s.path!==location.pathname)return;
 const go=()=>{const b=navButtons();if(s.nav>=0&&b[s.nav]&&!b[s.nav].classList.contains('active'))b[s.nav].click();setTimeout(()=>window.scrollTo(0,s.y),120);setTimeout(()=>window.scrollTo(0,s.y),450)};
 if(document.readyState==='complete')setTimeout(go,60);else window.addEventListener('load',()=>setTimeout(go,60))}
function safe(){const el=document.activeElement;return !document.querySelector('dialog[open]')&&!(el&&(el.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,[contenteditable=true]')))}
function reload(){remember();location.reload()}
async function check(){if(busy)return;busy=true;try{let r=await fetch('/__preview_version',{cache:'no-store'});if(!r.ok)return;let x=await r.json();if(version===null)version=x.version;else if(version!==x.version){pending=true;if(safe())reload()}}catch(e){}finally{busy=false}}
restore();setInterval(check,1500);document.addEventListener('visibilitychange',check);window.addEventListener('focus',check);document.addEventListener('focusout',()=>{if(pending)setTimeout(check,400)});document.addEventListener('close',()=>{if(pending)setTimeout(check,400)},true);check()})();'''

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        super().end_headers()
    def send_bytes(self, data, content_type):
        self.send_response(200)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/__preview_version':
            self.send_bytes(json.dumps({'version': revision()}).encode(), 'application/json; charset=utf-8'); return
        if path == '/__preview_client.js':
            self.send_bytes(CLIENT, 'application/javascript; charset=utf-8'); return
        p = Path(self.translate_path(self.path))
        if p.is_dir(): p = p / 'index.html'
        if p.is_file() and p.suffix.lower() == '.html':
            data = p.read_bytes()
            script = b'<script src="/__preview_client.js"></script>'
            data = data.replace(b'</body>',script+b'</body>',1) if b'</body>' in data else data+script
            self.send_bytes(data,'text/html; charset=utf-8'); return
        # The browser must never receive 304 for an older preview asset.
        if 'If-Modified-Since' in self.headers: del self.headers['If-Modified-Since']
        if 'If-None-Match' in self.headers: del self.headers['If-None-Match']
        return super().do_GET()
    def log_message(self, fmt, *args):
        if not self.path.startswith('/__preview_'):
            super().log_message(fmt, *args)

if __name__ == '__main__':
    print('TSmartLabs live preview op poort 4194 · automatisch bijwerken ingeschakeld', flush=True)
    ThreadingHTTPServer(('0.0.0.0',4194), Handler).serve_forever()
