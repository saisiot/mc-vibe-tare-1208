# 멀티캠퍼스 바이브코딩 실습 파일

2026년 12월 8~10일 수업에서 쓰는 엑셀, PPT, 가계부 실습 자료예요. 수업 순서와 요청문은 [학생 강의실](https://tare.my/mv2612)에서 봅니다.

## 바탕화면에 한 번 받기

Git을 설치한 뒤 Windows에서는 **PowerShell**, Mac에서는 **터미널**을 새로 엽니다. `git --version`을 입력해서 `git version`으로 시작하는 줄이 보이는지 확인하세요.

### Windows

PowerShell에 아래 줄을 먼저 붙여 넣습니다. 회사 PC에서 바탕화면이 OneDrive로 연결되어 있어도 Windows가 쓰는 바탕화면 폴더를 엽니다.

```powershell
Set-Location -LiteralPath ([Environment]::GetFolderPath('DesktopDirectory'))
```

### Mac

터미널에 아래 줄을 붙여 넣습니다.

```sh
cd ~/Desktop
```

같은 창에서 아래 한 줄을 붙여 넣고 Enter를 누르세요.

```sh
git clone https://github.com/saisiot/mc-vibe-tare-1208.git
```

바탕화면에 **mc-vibe-tare-1208** 폴더가 생기고, 안에서 **1-6-excel**과 **ledger**가 보이면 준비 완료예요.

## Code에서 해당 차시 폴더 열기

Claude 앱에서 **Code → 새로 만들기 → 이 컴퓨터 → 폴더 열기…**를 누릅니다. **바탕화면 → mc-vibe-tare-1208** 안에서 아래 표의 폴더를 골라요. Code 입력창 아래에 차시 폴더 이름이 보이면 맞아요.

| 수업 | 열 폴더 |
| --- | --- |
| 1-1 매달 하던 일 보기 | `1-1-start` 안의 `team_sales.xlsx`와 `report_2026-09.pptx`를 탐색기에서 열어 보기만 해요. |
| 1-2 첫 페이지 만들기 | `mc-vibe-tare-1208` 안에 빈 `1-2-hello`를 만들고 엽니다. 막혔을 때는 `1-2-hello-join`을 엽니다. |
| 1-3 요청하기 | `1-3-prompts` (합류: `1-3-prompts-join`) |
| 1-4 Python | `1-4-python` |
| 1-5 피복 신청서 | `1-5-excel-mission` |
| 1-6 실적 분석 | `1-6-excel` (합류: `1-6-excel-join`). 두 폴더에 단계 8에서 쓰는 `완주로컬푸드_2022_판매.xlsx`가 있어요. |
| 1-7 PPT 보고서 | `1-7-ppt` (합류: `1-7-ppt-join`) |
| 1-9 1일차 실습 | `1-9-1일차-실습` 안에서 미션 폴더 하나를 골라 엽니다. 07 데스크톱 앱은 Code가 아니라 채팅에서 해요. |
| 2-1~2-3 검수·검산·정리 | `2-1-review`, `2-2-skill`, `2-3-cleanup` |
| 2-4 가계부 시작 | `ledger`. 2-6 이후 가계부 앱을 이어서 실습할 때도 작업하던 폴더를 엽니다. |
| 2-5 팀 실적 대시보드 | `team-sales` |
| 2-4~3-7 가계부에서 막혔을 때 | 교재에 적힌 `ledger-b2-1`~`ledger-b2-7` 중 해당 폴더를 따로 열고 `join-guide.md`를 읽어요. |

수업 중에 만든 파일은 내 컴퓨터에 둡니다. Vercel에는 내 가계부 폴더만 배포합니다. Git이나 GitHub가 막히면 강사가 건네주는 폴더에서 이어갈 수 있어요.
