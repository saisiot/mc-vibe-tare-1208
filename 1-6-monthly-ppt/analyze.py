"""team_sales.xlsx의 실적 시트를 지역별로 집계합니다."""

import argparse
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from zipfile import BadZipFile

from openpyxl import load_workbook
from openpyxl.utils.exceptions import InvalidFileException


FILE_NAME = "team_sales.xlsx"
SHEET_NAME = "실적"
HEADERS = ("월", "지역", "제품군", "목표(만원)", "실적(만원)")
RESULT_HEADERS = ("지역", "목표 합계(만원)", "실적 합계(만원)", "달성률")


def read_totals(month):
    path = Path(FILE_NAME)
    try:
        workbook = load_workbook(path, read_only=True, data_only=True)
    except (OSError, BadZipFile, InvalidFileException) as exc:
        raise ValueError(f"{path.name}을 열 수 없습니다. 현재 폴더와 파일을 확인하세요.") from exc

    totals = {}
    source_count = 0
    selected_count = 0
    try:
        if SHEET_NAME not in workbook.sheetnames:
            found = ", ".join(workbook.sheetnames)
            raise ValueError(f"{path.name}에서 '{SHEET_NAME}' 시트를 찾을 수 없습니다. 현재 시트: {found}")

        rows = workbook[SHEET_NAME].iter_rows(max_col=5, values_only=True)
        if next(rows, None) != HEADERS:
            raise ValueError(f"{SHEET_NAME}!A1:E1에서 월·지역·제품군·목표(만원)·실적(만원)을 확인하세요.")

        for row_number, row in enumerate(rows, start=2):
            if all(value is None for value in row):
                continue
            row_month, region, product, target, actual = row
            if type(row_month) is not int or row_month not in range(1, 11):
                raise ValueError(f"{SHEET_NAME}!A{row_number}에 1~10 사이의 월을 입력하세요.")
            if not isinstance(region, str) or not region.strip() or not isinstance(product, str) or not product.strip():
                raise ValueError(f"{SHEET_NAME}!B{row_number}:C{row_number}의 지역과 제품군을 확인하세요.")
            if type(target) is not int or type(actual) is not int:
                raise ValueError(f"{SHEET_NAME}!D{row_number}:E{row_number}에 만원 단위 정수를 입력하세요.")

            source_count += 1
            if month is not None and row_month != month:
                continue
            selected_count += 1
            old_target, old_actual = totals.get(region, (0, 0))
            totals[region] = (old_target + target, old_actual + actual)
    finally:
        workbook.close()

    if not selected_count:
        period = f"{month}월" if month is not None else "1~10월"
        raise ValueError(f"{SHEET_NAME} 시트에 집계할 {period} 데이터가 없습니다.")
    return source_count, selected_count, totals


def result_row(region, target, actual):
    rate = "계산 불가"
    if target:
        percent = Decimal(actual) * 100 / Decimal(target)
        rate = f"{percent.quantize(Decimal('0.1'), rounding=ROUND_HALF_UP):.1f}%"
    return region, f"{target:,}", f"{actual:,}", rate


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--month", type=int, choices=range(1, 11), help="생략하면 1~10월 누계")
    month = parser.parse_args().month
    try:
        source_count, selected_count, totals = read_totals(month)
    except ValueError as exc:
        parser.exit(1, f"오류: {exc}\n")

    period = f"2026-{month:02}" if month is not None else "2026년 1~10월"
    print(f"입력 파일: {FILE_NAME}\n시트: {SHEET_NAME}\n집계 기간: {period}")
    print(f"원본 행 수: {source_count}\n집계 행 수: {selected_count}")
    print(" | ".join(RESULT_HEADERS))
    for region, (target, actual) in totals.items():
        print(" | ".join(result_row(region, target, actual)))


if __name__ == "__main__":
    main()
