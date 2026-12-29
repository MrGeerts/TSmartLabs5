#!/usr/bin/env python3
"""Static server for the VoltLab/VCA module.

Use immutable caching for versioned URLs and conditional revalidation for
unversioned files, avoiding no-store downloads on every page visit.
"""
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

ROOT = os.path.dirname(os.path.abspath(__file__))


class VersionAwareCacheHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        request = urlsplit(self.path)
        versioned = bool(parse_qs(request.query).get("v"))
        if versioned:
            # Query-versioned scripts/styles are immutable until their URL changes.
            self.send_header("Cache-Control", "public, max-age=31536000, immutable")
        else:
            # Keep content fresh, but allow the browser to reuse it after a cheap 304.
            self.send_header("Cache-Control", "no-cache, max-age=0, must-revalidate")
            self.send_header("Pragma", "no-cache")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stdout.write("%s - - [%s] %s\n" % (self.address_string(), self.log_date_time_string(), fmt % args))
        sys.stdout.flush()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4194
    server = ThreadingHTTPServer(("0.0.0.0", port), VersionAwareCacheHandler)
    print(f"Serving {ROOT} on 0.0.0.0:{port} with version-aware caching")
    server.serve_forever()
