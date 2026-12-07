"""기존 한 장 양식에 월별 실적을 채워 새 PPT로 저장합니다."""
import argparse
from pathlib import Path
from tempfile import NamedTemporaryFile
from pptx import Presentation
from analyze import read_totals, result_row


def set_text(frame, value):
    paragraph = frame.paragraphs[0]
    if not paragraph.runs:
        raise ValueError('양식의 텍스트 런을 찾을 수 없습니다.')
    paragraph.runs[0].text = str(value)
    for run in paragraph.runs[1:]:
        run.text = ''


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--month', type=int, choices=range(1, 11), required=True)
    month = parser.parse_args().month
    destination = Path(f'report_2026-{month:02}.pptx')
    try:
        _, count, totals = read_totals(month)
        deck = Presentation('report_template.pptx')
        if len(deck.slides) != 1:
            raise ValueError('한 장짜리 양식이 필요합니다.')
        shapes = deck.slides[0].shapes
        tables = [shape.table for shape in shapes if shape.has_table]
        titles = [shape for shape in shapes if shape.has_text_frame and '월 팀 실적 요약' in shape.text]
        if len(tables) != 1 or len(titles) != 1 or len(tables[0].rows) != 5 or len(tables[0].columns) != 4 or len(totals) != 4:
            raise ValueError('양식의 제목 또는 표가 예상과 다릅니다.')
        set_text(titles[0].text_frame, f'{month}월 팀 실적 요약')
        table = tables[0]
        for i, (region, (target, actual)) in enumerate(totals.items(), 1):
            for j, value in enumerate(result_row(region, target, actual)):
                set_text(table.cell(i, j).text_frame, value)
        temp = None
        try:
            with NamedTemporaryFile(dir='.', suffix='.pptx', delete=False) as handle:
                temp = Path(handle.name)
            deck.save(temp)
            temp.replace(destination)
        finally:
            if temp is not None:
                temp.unlink(missing_ok=True)
        print(f'기준 월: {month}월 / 집계: {count}행 / 슬라이드: {len(deck.slides)}장')
        print(f'저장: {destination}')
    except (OSError, ValueError) as exc:
        parser.exit(1, f'오류: {exc}\n파일 위치와 열린 PPT를 확인하세요.\n')


if __name__ == '__main__':
    main()
