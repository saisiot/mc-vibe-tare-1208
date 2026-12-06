"""지역별 집계로 report_2026-MM.pptx를 만듭니다."""

import argparse
from pathlib import Path
from tempfile import NamedTemporaryFile

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

from analyze import FILE_NAME, RESULT_HEADERS, SHEET_NAME, read_totals, result_row


INCLUDE_REGION_SLIDES = False


def add_slide(deck, title, rows, row_count):
    slide = deck.slides.add_slide(deck.slide_layouts[6])
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = RGBColor.from_string("F4F8F3")

    def label(text, top, size, color, bold=False):
        shape = slide.shapes.add_textbox(Inches(0.8), Inches(top), Inches(11.7), Inches(0.7))
        paragraph = shape.text_frame.paragraphs[0]
        paragraph.text = text
        paragraph.font.name = "맑은 고딕"
        paragraph.font.size = Pt(size)
        paragraph.font.bold = bold
        paragraph.font.color.rgb = RGBColor.from_string(color)

    label(title, 0.72, 32, "244A37", True)
    label(f"금액 단위 만원  |  집계 {row_count}행", 1.55, 15, "42604D")
    values = [RESULT_HEADERS, *rows]
    table = slide.shapes.add_table(
        len(values), 4, Inches(0.88), Inches(2.45), Inches(11.56), Inches(0.68 * len(values))
    ).table
    for row_index, row in enumerate(values):
        table.rows[row_index].height = Inches(0.68)
        for column_index, value in enumerate(row):
            cell = table.cell(row_index, column_index)
            cell.text = value
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.fill.solid()
            cell.fill.fore_color.rgb = RGBColor.from_string("DBEADD" if row_index == 0 else "FFFFFF")
            paragraph = cell.text_frame.paragraphs[0]
            paragraph.alignment = PP_ALIGN.LEFT if column_index == 0 else PP_ALIGN.RIGHT
            paragraph.font.name = "맑은 고딕"
            paragraph.font.size = Pt(17)
            paragraph.font.bold = row_index == 0
            paragraph.font.color.rgb = RGBColor.from_string("24352B")

    label(f"근거: {FILE_NAME} / {SHEET_NAME} 시트", 6.67, 13, "42604D")


def build_report(month, rows, selected_count, include_regions=INCLUDE_REGION_SLIDES):
    deck = Presentation()
    deck.slide_width = Inches(13.333)
    deck.slide_height = Inches(7.5)
    add_slide(deck, f"{month}월 팀 실적 요약", rows, selected_count)
    if include_regions:
        for row in rows:
            add_slide(deck, f"{month}월 {row[0]} 실적", [row], selected_count)
    return deck


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--month", required=True, type=int, choices=range(1, 11), help="보고서 기준 월")
    month = parser.parse_args().month
    try:
        _, selected_count, totals = read_totals(month)
    except ValueError as exc:
        parser.exit(1, f"오류: {exc}\n")

    rows = [result_row(region, target, actual) for region, (target, actual) in totals.items()]
    deck = build_report(month, rows, selected_count)
    destination = Path(f"report_2026-{month:02}.pptx")
    temp_path = None
    try:
        with NamedTemporaryFile(dir=".", suffix=".pptx", delete=False) as temp:
            temp_path = Path(temp.name)
        deck.save(temp_path)
        temp_path.replace(destination)
    except OSError as exc:
        parser.exit(1, f"오류: {destination}을 저장할 수 없습니다. 열린 PowerPoint 창과 폴더 권한을 확인하세요.\n")
    finally:
        if temp_path is not None:
            temp_path.unlink(missing_ok=True)

    print(f"입력 파일: {FILE_NAME}\n시트: {SHEET_NAME}\n기준 월: 2026-{month:02}")
    print(f"집계 행 수: {selected_count}\n슬라이드 수: {len(deck.slides)}")
    print(f"저장 위치: 현재 폴더의 {destination}")


if __name__ == "__main__":
    main()
