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

바탕화면에 **mc-vibe-tare-1208** 폴더가 생기고, 안에서 **1-3-excel**과 **ledger**가 보이면 준비 완료예요.

## 차시마다 내 작업 폴더 열기

바탕화면에서 이번 차시에 쓸 폴더 하나를 복사해서 Windows는 `C:\vibe`, Mac은 `~/vibe`에 붙여 넣어요. Claude 앱의 **Code → 폴더 열기…**에서는 복사해 둔 폴더를 선택합니다. 바로 앞 차시에서 쓴 폴더를 이어 쓰라고 하면 그 폴더를 다시 열어요.

| 수업 | 복사할 폴더 |
| --- | --- |
| 1-2 첫 페이지 만들기 | 빈 `1-2-hello` 폴더를 내 작업 위치에 만들어요. 바탕화면의 `1-2-hello`는 강사가 합류를 안내할 때 열어요. |
| 1-3~1-7 엑셀과 PPT | `1-3-excel`부터 `1-7-debug`까지 해당 차시 번호의 폴더 |
| 2-1~2-3 검수·검산·정리 | `2-1-review`, `2-2-skill`, `2-3-cleanup` |
| 2-4 가계부 시작 | `ledger`. 2-6 이후 가계부 앱을 이어서 실습할 때도 이 폴더를 엽니다. |
| 2-5 팀 실적 대시보드 | `team-sales` |
| 2-4~3-7 가계부에서 막혔을 때 | 교재에 적힌 `ledger-b2-1`~`ledger-b2-7` 중 해당 폴더를 골라 `join-guide.md`를 읽어요. 작업 중인 가계부에 덮어쓰지 않아요. |

Git 설치나 다운로드가 막히면 강사가 나눠 주는 ZIP으로 이어갑니다.
