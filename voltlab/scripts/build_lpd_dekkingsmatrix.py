#!/usr/bin/env python3
"""Build a printable LPD ↔ module matrix PDF from the platform's reference data.

Requires PyMuPDF (``python -m pip install pymupdf``). Run from any directory:
    python scripts/build_lpd_dekkingsmatrix.py
"""
from __future__ import annotations

from collections import Counter, defaultdict
from pathlib import Path
import json
import math
import re

import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "lpd-reference-data.js"
OUTPUT_PATH = ROOT / "assets" / "documenten" / "lpd-dekkingsmatrix.pdf"
PREVIEW_DIR = ROOT / "assets" / "lpd-matrix-preview"
PREVIEW_SCALE = 2.0  # 144 dpi at PDF's 72 pt/in; sharp enough for on-screen zoom.

FONT_REG = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
FONT_BOLD = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")

DARK = (20 / 255, 47 / 255, 35 / 255)       # official forest green
LIME = (165 / 255, 200 / 255, 59 / 255)     # official lime
INK = (32 / 255, 39 / 255, 35 / 255)
MUTED = (107 / 255, 119 / 255, 108 / 255)
PALE = (245 / 255, 247 / 255, 243 / 255)
PALE_LIME = (241 / 255, 246 / 255, 226 / 255)
BORDER = (225 / 255, 232 / 255, 222 / 255)
DIRECT = (79 / 255, 112 / 255, 31 / 255)
PARTIAL = (182 / 255, 112 / 255, 38 / 255)
MISSING = (171 / 255, 75 / 255, 69 / 255)
PALE_RED = (252 / 255, 241 / 255, 239 / 255)
WHITE = (1, 1, 1)


def load_dataset() -> dict:
    text = DATA_PATH.read_text(encoding="utf-8")
    prefix = "window.TSM_LPD_REFERENCE_DATA = "
    if not text.startswith(prefix):
        raise ValueError(f"Unexpected data format in {DATA_PATH}")
    body = text[len(prefix):].strip()
    if not body.endswith(";"):
        raise ValueError("LPD reference data is missing its terminating semicolon")
    data = json.loads(body[:-1])
    if len(data.get("objectives", {})) != 38:
        raise ValueError("Expected all 38 LPD objectives in the source data")
    if len(data.get("modules", {})) != 31:
        raise ValueError("Expected the 31 platform modules in the source data")
    return data


def id_sort(value: str) -> tuple[int, str]:
    match = re.match(r"(\d+)(.*)", str(value))
    return (int(match.group(1)), match.group(2)) if match else (999, str(value))


def register_fonts(page) -> None:
    page.insert_font(fontname="DVReg", fontfile=str(FONT_REG))
    page.insert_font(fontname="DVBold", fontfile=str(FONT_BOLD))


def text(page, point, value, size=8, color=INK, bold=False):
    return page.insert_text(
        point, str(value), fontsize=size,
        fontname="DVBold" if bold else "DVReg", color=color,
    )


def text_width(value: str, size: float, bold=False) -> float:
    font = fitz.Font(fontfile=str(FONT_BOLD if bold else FONT_REG))
    return font.text_length(str(value), fontsize=size)


def fit_line(value: str, max_width: float, size: float, bold=False) -> str:
    value = " ".join(str(value).replace("\n", " ").split())
    if text_width(value, size, bold) <= max_width:
        return value
    words = value.split()
    result = ""
    for word in words:
        candidate = (result + " " + word).strip()
        if text_width(candidate + "…", size, bold) > max_width:
            break
        result = candidate
    return (result.rstrip(" ,;–-") + "…") if result else "…"


def wrap_text(value: str, max_width: float, size: float, bold=False) -> list[str]:
    font = fitz.Font(fontfile=str(FONT_BOLD if bold else FONT_REG))
    normalized = " ".join(str(value).replace("\n", " ").split())
    lines: list[str] = []
    line = ""
    for word in normalized.split():
        candidate = (line + " " + word).strip()
        if line and font.text_length(candidate, fontsize=size) > max_width:
            lines.append(line)
            line = word
        else:
            line = candidate
    if line:
        lines.append(line)
    return lines or [""]


def compact_objective(value: str, max_chars=75) -> str:
    value = " ".join(str(value).replace("\n", " ").split())
    value = re.sub(r"^De leerlingen\s+", "", value)
    if len(value) <= max_chars:
        return value
    snippet = value[: max_chars - 1]
    if " " in snippet:
        snippet = snippet.rsplit(" ", 1)[0]
    return snippet.rstrip(" ,;–-") + "…"


def module_number(module: dict) -> int:
    return int(str(module["id"]).replace("M", ""))


def build_mappings(data: dict):
    modules = sorted(data["modules"].values(), key=module_number)
    objectives = sorted(data["objectives"].values(), key=lambda obj: id_sort(obj["id"]))
    by_lpd: dict[str, dict[str, str]] = defaultdict(dict)
    by_module: dict[str, list[tuple[str, str]]] = defaultdict(list)
    relation_totals = Counter()
    for module in modules:
        for ref in module.get("references", []):
            lpd_id = str(ref["id"])
            relation = ref["relation"]
            if relation not in {"direct", "partial"}:
                raise ValueError(f"Unknown relation {relation!r} in {module['id']}")
            if lpd_id in by_lpd and module["id"] in by_lpd[lpd_id]:
                raise ValueError(f"Duplicate LPD mapping {lpd_id} in {module['id']}")
            by_lpd[lpd_id][module["id"]] = relation
            by_module[module["id"]].append((lpd_id, relation))
            relation_totals[relation] += 1
    missing = [obj for obj in objectives if not by_lpd.get(str(obj["id"]))]
    return modules, objectives, by_lpd, by_module, relation_totals, missing


def draw_footer(page, page_no: int, page_count_label: str, note: str = "") -> None:
    width, height = page.rect.width, page.rect.height
    page.draw_line((32, height - 31), (width - 32, height - 31), color=BORDER, width=0.7)
    if note:
        text(page, (34, height - 17), note, 6.2, MUTED)
    text(page, (width - 72, height - 16), f"{page_no}  /  {page_count_label}", 6.5, MUTED, bold=True)


def draw_brand_header(page, title: str, subtitle: str, page_label: str) -> None:
    width = page.rect.width
    page.draw_rect(fitz.Rect(0, 0, width, 76), color=DARK, fill=DARK)
    page.draw_rect(fitz.Rect(31, 22, 59, 50), color=LIME, fill=LIME, radius=0.15)
    # Simple lightning mark echoing the dashboard bolt icon.
    bolt = [(47, 26), (39, 37), (45, 37), (42, 46), (52, 34), (46, 34)]
    page.draw_polyline(bolt + [bolt[0]], color=DARK, fill=DARK, width=0.7, closePath=True)
    text(page, (70, 39), title, 18, WHITE, bold=True)
    text(page, (71, 57), subtitle, 8, (218 / 255, 229 / 255, 218 / 255))
    label_w = max(80, text_width(page_label, 7.2, True) + 20)
    page.draw_rect(fitz.Rect(width - 31 - label_w, 27, width - 31, 48), color=(44 / 255, 66 / 255, 48 / 255), fill=(44 / 255, 66 / 255, 48 / 255), radius=0.12)
    text(page, (width - 31 - label_w + 10, 41.5), page_label, 7.2, LIME, bold=True)


def matrix_page(doc, data, modules, objectives, by_lpd, relation_totals, missing, total_pages):
    width, height = 1190.55, 841.89  # A3 landscape, points
    page = doc.new_page(width=width, height=height)
    register_fonts(page)
    draw_brand_header(
        page,
        "LPD-dekkingsmatrix",
        "Elektrische installaties · 3de graad A-finaliteit · III-ElIn-a · januari 2024",
        "38 LPD’s  ·  31 modules",
    )

    covered = len(objectives) - len(missing)
    summary = f"{covered} van {len(objectives)} LPD’s hebben een geregistreerde modulekoppeling  ·  {len(missing)} zonder koppeling"
    text(page, (31, 98), summary, 9.2, INK, bold=True)
    text(page, (31, 112), "Elke cel toont de relatie van één module met één LPD. Raadpleeg de volgende pagina’s voor de modulecodes en de volledige doelomschrijvingen.", 7.0, MUTED)

    left = 29.0
    table_width = width - 58.0
    label_width = 244.0
    cell_width = (table_width - label_width) / len(modules)
    header_y = 122.0
    header_h = 27.0
    rows_y = header_y + header_h
    bottom_y = 766.0
    row_h = (bottom_y - rows_y) / len(objectives)

    # Header row.
    page.draw_rect(fitz.Rect(left, header_y, left + label_width, rows_y), color=DARK, fill=DARK)
    text(page, (left + 7, header_y + 17.5), "LEERPLANDOEL", 7.5, WHITE, bold=True)
    text(page, (left + label_width - 37, header_y + 17.5), "D / P", 6.2, (218 / 255, 229 / 255, 218 / 255), bold=True)
    for index, module in enumerate(modules):
        x = left + label_width + index * cell_width
        page.draw_rect(fitz.Rect(x, header_y, x + cell_width, rows_y), color=(44 / 255, 66 / 255, 48 / 255), fill=(44 / 255, 66 / 255, 48 / 255))
        module_id = module["id"]
        w = text_width(module_id, 6.4, True)
        text(page, (x + (cell_width - w) / 2, header_y + 17.5), module_id, 6.4, WHITE, bold=True)

    # Matrix body with alternating bands, explicit no-link rows, and cell marks.
    for row_index, objective in enumerate(objectives):
        y = rows_y + row_index * row_h
        lpd_id = str(objective["id"])
        mappings = by_lpd.get(lpd_id, {})
        no_link = not mappings
        base_fill = PALE_RED if no_link else (WHITE if row_index % 2 == 0 else (250 / 255, 251 / 255, 249 / 255))
        page.draw_rect(fitz.Rect(left, y, left + table_width, y + row_h), color=base_fill, fill=base_fill, width=0)
        if no_link:
            page.draw_rect(fitz.Rect(left, y, left + 2.5, y + row_h), color=MISSING, fill=MISSING, width=0)

        # Objective identifier and relation counts in the descriptor cell.
        id_text = f"LPD {lpd_id}"
        text(page, (left + 7, y + 10.6), id_text, 6.6, MISSING if no_link else DARK, bold=True)
        counts = Counter(mappings.values())
        status = "GEEN" if no_link else f"D{counts['direct']} · P{counts['partial']}"
        status_color = MISSING if no_link else MUTED
        status_width = text_width(status, 5.6, True)
        text(page, (left + label_width - status_width - 7, y + 10.5), status, 5.6, status_color, bold=True)
        desc_left = left + 47
        desc_right = left + label_width - status_width - 14
        available = max(36, desc_right - desc_left)
        description = fit_line(compact_objective(objective.get("objective", ""), 90), available, 5.7)
        text(page, (desc_left, y + 10.5), description, 5.7, MUTED if not no_link else MISSING)

        # Cells and marks.
        for col_index, module in enumerate(modules):
            x = left + label_width + col_index * cell_width
            cell_rect = fitz.Rect(x, y, x + cell_width, y + row_h)
            page.draw_rect(cell_rect, color=BORDER, fill=base_fill, width=0.35)
            relation = mappings.get(module["id"])
            if relation == "direct":
                cx, cy = x + cell_width / 2, y + row_h / 2 + 0.5
                page.draw_line((cx - 3.2, cy - 0.2), (cx - 0.8, cy + 2.2), color=DIRECT, width=1.35, lineCap=1)
                page.draw_line((cx - 0.8, cy + 2.2), (cx + 3.6, cy - 2.8), color=DIRECT, width=1.35, lineCap=1)
            elif relation == "partial":
                p_width = text_width("P", 6.7, True)
                text(page, (x + (cell_width - p_width) / 2, y + row_h / 2 + 2.4), "P", 6.7, PARTIAL, bold=True)

        # Thin row separator across the descriptor cell.
        page.draw_line((left, y + row_h), (left + label_width, y + row_h), color=BORDER, width=0.38)

    # Legend and an at-a-glance list of unmapped IDs.
    legend_y = 786.0
    page.draw_line((31, legend_y - 11), (width - 31, legend_y - 11), color=BORDER, width=0.8)
    # Direct check sample.
    page.draw_line((38, legend_y + 3), (41, legend_y + 6), color=DIRECT, width=1.4, lineCap=1)
    page.draw_line((41, legend_y + 6), (47, legend_y - 1), color=DIRECT, width=1.4, lineCap=1)
    text(page, (52, legend_y + 5), "directe koppeling", 6.6, INK)
    text(page, (143, legend_y + 5), "P", 7, PARTIAL, bold=True)
    text(page, (152, legend_y + 5), "deelaspect / partiële koppeling", 6.6, INK)
    text(page, (300, legend_y + 5), "Lege cel = geen koppeling geregistreerd", 6.6, MUTED)

    missing_ids = " · ".join(str(obj["id"]) for obj in missing)
    summary2 = f"Zonder geregistreerde koppeling: LPD {missing_ids}   |   {relation_totals['direct']} direct · {relation_totals['partial']} partieel"
    text(page, (31, legend_y + 21), summary2, 6.5, MISSING, bold=True)
    draw_footer(
        page, 1, total_pages,
        "Matrix op basis van de actuele module–LPD-koppelingen in de platformdata; de markering is geen certificering van volledige doelrealisatie.",
    )


def module_index_page(doc, data, modules, by_module, missing, relation_totals, total_pages):
    width, height = 595.28, 841.89  # A4 portrait
    page = doc.new_page(width=width, height=height)
    register_fonts(page)
    draw_brand_header(page, "Modulesleutel", "Lees de codes M01–M31 in de matrix", "MODULE-OVERZICHT")

    objectives_count = len(data["objectives"])
    covered_count = objectives_count - len(missing)
    # Three summary tiles.
    tile_y, tile_h, gap = 94, 53, 10
    tile_w = (width - 64 - 2 * gap) / 3
    cards = [
        ("31", "modules in het platform", DARK),
        (str(covered_count), f"van {objectives_count} LPD’s met koppeling", DIRECT),
        (str(len(missing)), "LPD’s zonder koppeling", MISSING),
    ]
    for i, (value, label, color) in enumerate(cards):
        x = 32 + i * (tile_w + gap)
        page.draw_rect(fitz.Rect(x, tile_y, x + tile_w, tile_y + tile_h), color=PALE, fill=PALE, radius=0.12)
        text(page, (x + 11, tile_y + 24), value, 17, color, bold=True)
        text(page, (x + 11, tile_y + 42), label, 6.5, MUTED)

    text(page, (32, 171), "MODULES", 7, MUTED, bold=True)
    columns = [modules[:16], modules[16:]]
    col_xs = [32.0, 306.0]
    col_w = 257.0
    top_y = 183.0
    row_h = 30.0
    for col_no, column in enumerate(columns):
        x = col_xs[col_no]
        for row_index, module in enumerate(column):
            y = top_y + row_index * row_h
            fill = WHITE if row_index % 2 == 0 else (249 / 255, 251 / 255, 247 / 255)
            page.draw_rect(fitz.Rect(x, y, x + col_w, y + row_h - 1.2), color=fill, fill=fill, width=0)
            page.draw_rect(fitz.Rect(x, y, x + 3, y + row_h - 1.2), color=LIME, fill=LIME, width=0)
            module_id = module["id"]
            title = module.get("title", "")
            text(page, (x + 9, y + 12), module_id, 6.9, DARK, bold=True)
            title_x = x + 43
            max_title = col_w - 51
            title_line = fit_line(title, max_title, 6.8)
            text(page, (title_x, y + 12), title_line, 6.8, INK)
            refs = sorted(by_module.get(module_id, []), key=lambda item: id_sort(item[0]))
            refs_text = "LPD’s: " + " · ".join(f"{lpd_id}{'D' if relation == 'direct' else 'P'}" for lpd_id, relation in refs)
            text(page, (x + 9, y + 23), refs_text, 5.8, DIRECT if any(r == "direct" for _, r in refs) else MUTED)

    # List the uncovered IDs clearly without overstating unregistered links as proof of absence.
    panel_y = 681.0
    panel_h = 73.0
    page.draw_rect(fitz.Rect(32, panel_y, width - 32, panel_y + panel_h), color=PALE_RED, fill=PALE_RED, radius=0.12)
    text(page, (44, panel_y + 17), "GEEN GEREGISTREERDE MODULEKOPPELING", 7, MISSING, bold=True)
    missing_ids = "  ·  ".join(f"LPD {obj['id']}" for obj in missing)
    text(page, (44, panel_y + 34), missing_ids, 8, INK, bold=True)
    text(page, (44, panel_y + 51), "De volledige doelomschrijvingen staan in het LPD-register hierna; controleer lege matrixrijen bij actualisering van modules.", 6.4, MUTED)

    # Concise key + scope note.
    text(page, (32, 774), "LEGENDA", 6.4, DARK, bold=True)
    text(page, (83, 774), "✓ directe koppeling   ·   P deelaspect / partiële koppeling   ·   lege cel: geen link vastgelegd", 6.3, MUTED)
    text(page, (32, 790), "Bron: platformdata gebaseerd op Elektrische installaties · III-ElIn-a · januari 2024.", 6.3, MUTED)
    text(page, (32, 802), "De matrix toont geregistreerde links; geen markering is op zichzelf geen bewijs dat een onderwerp nergens voorkomt.", 6.1, MUTED)
    draw_footer(page, 2, total_pages)


def objective_card(page, rect, objective, by_lpd):
    lpd_id = str(objective["id"])
    links = by_lpd.get(lpd_id, {})
    counts = Counter(links.values())
    no_link = not links
    accent = MISSING if no_link else (LIME if counts["direct"] else PARTIAL)
    x, y, right, bottom = rect
    page.draw_rect(fitz.Rect(x, y, right, bottom), color=BORDER, fill=WHITE, width=0.65, radius=0.15)
    page.draw_rect(fitz.Rect(x, y, x + 3, bottom), color=accent, fill=accent, width=0)

    tag = f"LPD {lpd_id}"
    page.draw_rect(fitz.Rect(x + 9, y + 8, x + 59, y + 22), color=PALE_RED if no_link else PALE_LIME, fill=PALE_RED if no_link else PALE_LIME, radius=0.12)
    text(page, (x + 14, y + 18), tag, 6.9, MISSING if no_link else DARK, bold=True)
    status = "GEEN LINK" if no_link else f"D {counts['direct']}  ·  P {counts['partial']}"
    status_width = text_width(status, 6.0, True)
    text(page, (right - 9 - status_width, y + 18), status, 6.0, MISSING if no_link else (DIRECT if counts["direct"] else PARTIAL), bold=True)

    section = objective.get("section", "")
    text(page, (x + 10, y + 32), section, 5.8, MUTED)
    content = " ".join(objective.get("objective", "").replace("\n", " ").split())
    body_x = x + 10
    body_y = y + 45
    body_width = right - x - 20
    body_size = 7.25
    lines = wrap_text(content, body_width, body_size)
    line_height = 8.6
    page.insert_textbox(
        fitz.Rect(body_x, body_y - 7, body_x + body_width, body_y + len(lines) * line_height + 1),
        "\n".join(lines),
        fontname="DVReg",
        fontsize=body_size,
        lineheight=1.12,
        color=INK,
    )
    pages = objective.get("source_pages", [])
    page_label = "Leerplan p. " + ("–".join(str(p) for p in pages) if pages else "—")
    text(page, (x + 10, bottom - 7), page_label, 5.5, MUTED)


def objective_register_pages(doc, objectives, by_lpd, first_page_no, total_pages):
    width, height = 595.28, 841.89
    # Two readable columns, fourteen objectives per page, with complete objective wording.
    chunks = [objectives[i:i + 14] for i in range(0, len(objectives), 14)]
    page_no = first_page_no
    for chunk_no, chunk in enumerate(chunks, start=1):
        page = doc.new_page(width=width, height=height)
        register_fonts(page)
        draw_brand_header(
            page,
            "LPD-doelenregister",
            "Volledige doelomschrijvingen en de geregistreerde modulekoppeling",
            f"DEEL {chunk_no} / {len(chunks)}",
        )
        text(page, (32, 94), "Doeltekst en paginaverwijzing komen uit de platformreferentiegegevens.", 6.6, MUTED)
        col_gap = 16.0
        margin = 32.0
        col_w = (width - 2 * margin - col_gap) / 2
        col_xs = [margin, margin + col_w + col_gap]
        top_y = 105.0
        bottom_limit = height - 43.0
        # Keep ascending order within each column; balance by splitting the chunk in half.
        split = math.ceil(len(chunk) / 2)
        groups = [chunk[:split], chunk[split:]]
        for col_no, group in enumerate(groups):
            x = col_xs[col_no]
            y = top_y
            for objective in group:
                lpd_id = str(objective["id"])
                content = " ".join(objective.get("objective", "").replace("\n", " ").split())
                lines = wrap_text(content, col_w - 20, 7.25)
                card_h = 45 + len(lines) * 8.6 + 13
                if y + card_h > bottom_limit:
                    raise ValueError(
                        f"LPD {lpd_id} overflows the objective register; reduce font or create another page."
                    )
                objective_card(page, (x, y, x + col_w, y + card_h), objective, by_lpd)
                y += card_h + 6.0
        draw_footer(
            page, page_no, total_pages,
            "D = directe koppeling · P = deelaspect / partiële koppeling · leeg in de matrix = geen registratie.",
        )
        page_no += 1
    return page_no


def main() -> None:
    if not FONT_REG.exists() or not FONT_BOLD.exists():
        raise FileNotFoundError("De DejaVu Sans-lettertypen zijn niet beschikbaar op dit systeem.")
    data = load_dataset()
    modules, objectives, by_lpd, by_module, relation_totals, missing = build_mappings(data)
    total_pages = 2 + math.ceil(len(objectives) / 14)

    doc = fitz.open()
    doc.set_metadata({
        "title": "LPD-dekkingsmatrix · Elektrische installaties",
        "author": "TSmartLabs",
        "subject": "Overzicht van LPD-koppelingen met modules M01–M31",
        "keywords": "LPD, matrix, elektrische installaties, modulekoppelingen",
    })
    matrix_page(doc, data, modules, objectives, by_lpd, relation_totals, missing, total_pages)
    module_index_page(doc, data, modules, by_module, missing, relation_totals, total_pages)
    objective_register_pages(doc, objectives, by_lpd, 3, total_pages)

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUTPUT_PATH, garbage=4, deflate=True)

    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    for old_preview in PREVIEW_DIR.glob("page-*.png"):
        old_preview.unlink()
    preview_matrix = fitz.Matrix(PREVIEW_SCALE, PREVIEW_SCALE)
    for page_number, page in enumerate(doc, start=1):
        page.get_pixmap(matrix=preview_matrix, alpha=False, annots=True).save(
            PREVIEW_DIR / f"page-{page_number:02d}.png"
        )

    doc.close()
    print(f"Generated {OUTPUT_PATH}")
    print(f"Rendered {len(list(PREVIEW_DIR.glob('page-*.png')))} preview pages in {PREVIEW_DIR}")
    print(f"Objectives: {len(objectives)} | modules: {len(modules)} | links: {sum(relation_totals.values())} "
          f"(direct {relation_totals['direct']}, partial {relation_totals['partial']}) | "
          f"no registered link: {', '.join(obj['id'] for obj in missing)}")


if __name__ == "__main__":
    main()
