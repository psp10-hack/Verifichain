#!/usr/bin/env python3
"""Build VerifiChain_Project_Context.docx from REPORT_CONTEXT_FOR_AI.md."""
from pathlib import Path

from docx import Document
from docx.enum.text import WD_LINE_SPACING
from docx.shared import Inches, Pt
from docx.enum.style import WD_STYLE_TYPE

ROOT = Path(__file__).resolve().parents[1]
MD_PATH = ROOT / "REPORT_CONTEXT_FOR_AI.md"
OUT_PATH = ROOT / "VerifiChain_Project_Context.docx"


def set_doc_defaults(doc: Document) -> None:
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    pf = normal.paragraph_format
    pf.line_spacing_rule = WD_LINE_SPACING.SINGLE
    pf.space_after = Pt(6)

    for level, size in [(1, 18), (2, 14), (3, 12)]:
        name = f"VC Heading {level}"
        try:
            h = doc.styles[name]
        except KeyError:
            h = doc.styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
            h.base_style = doc.styles[f"Heading {level}"]
        h.font.name = "Calibri"
        h.font.size = Pt(size)
        h.font.bold = True


def add_table(doc: Document, rows: list[list[str]]) -> None:
    if not rows:
        return
    cols = max(len(r) for r in rows)
    table = doc.add_table(rows=len(rows), cols=cols)
    table.style = "Table Grid"
    for ri, row in enumerate(rows):
        for ci in range(cols):
            cell_text = row[ci].strip() if ci < len(row) else ""
            cell_text = cell_text.replace("**", "")
            table.rows[ri].cells[ci].text = cell_text
    doc.add_paragraph()


def parse_md_to_docx(md_text: str, doc: Document) -> None:
    lines = md_text.splitlines()
    i = 0
    table_buf: list[list[str]] = []
    in_code = False
    code_lines: list[str] = []

    def flush_table():
        nonlocal table_buf
        if table_buf:
            # drop markdown separator row |---|
            filtered = [r for r in table_buf if not all(set(c.strip()) <= {"-", ":"} for c in r)]
            add_table(doc, filtered)
            table_buf = []

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if stripped.startswith("```"):
            if in_code:
                p = doc.add_paragraph()
                run = p.add_run("\n".join(code_lines))
                run.font.name = "Consolas"
                run.font.size = Pt(9)
                code_lines = []
                in_code = False
            else:
                flush_table()
                in_code = True
            i += 1
            continue

        if in_code:
            code_lines.append(line)
            i += 1
            continue

        if stripped.startswith("|") and "|" in stripped[1:]:
            cells = [c.strip() for c in stripped.strip("|").split("|")]
            table_buf.append(cells)
            i += 1
            continue
        flush_table()

        if stripped == "---":
            doc.add_paragraph()
            i += 1
            continue

        if stripped.startswith("## "):
            doc.add_heading(stripped[3:].replace("**", ""), level=1)
            i += 1
            continue

        if stripped.startswith("### "):
            doc.add_heading(stripped[4:].replace("**", ""), level=2)
            i += 1
            continue

        if stripped.startswith("# "):
            doc.add_heading(stripped[2:].replace("**", ""), level=0)
            i += 1
            continue

        if stripped.startswith("> "):
            p = doc.add_paragraph(stripped[2:].replace("**", ""))
            p.paragraph_format.left_indent = Inches(0.25)
            p.runs[0].italic = True
            i += 1
            continue

        if stripped.startswith("- ") or stripped.startswith("* "):
            text = stripped[2:].replace("**", "")
            doc.add_paragraph(text, style="List Bullet")
            i += 1
            continue

        if len(stripped) > 2 and stripped[0].isdigit() and stripped[1:3] == ". ":
            text = stripped[3:].replace("**", "")
            doc.add_paragraph(text, style="List Number")
            i += 1
            continue

        if not stripped:
            i += 1
            continue

        if stripped.startswith("**") and stripped.endswith("**"):
            p = doc.add_paragraph()
            run = p.add_run(stripped.strip("*"))
            run.bold = True
            i += 1
            continue

        doc.add_paragraph(stripped.replace("**", ""))
        i += 1

    flush_table()


def main() -> None:
    md = MD_PATH.read_text(encoding="utf-8")
    doc = Document()
    set_doc_defaults(doc)

    title = doc.add_heading("VerifiChain — Full Project Context", 0)
    title.alignment = 0
    sub = doc.add_paragraph(
        "Academic report reference document. Share this file with collaborators or paste sections into report-writing tools."
    )
    sub.runs[0].italic = True
    doc.add_paragraph()

    parse_md_to_docx(md, doc)

    doc.add_page_break()
    foot = doc.add_paragraph("Generated from docs/REPORT_CONTEXT_FOR_AI.md in the VerifiChain repository.")
    foot.runs[0].font.size = Pt(9)
    foot.runs[0].italic = True

    doc.save(OUT_PATH)
    print(f"Wrote {OUT_PATH}")


if __name__ == "__main__":
    main()