@echo off
cd /d "%~dp0"
set /p "month=Month (1-10): "
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" make_ppt.py --month "%month%"
) else (
  py -3 make_ppt.py --month "%month%"
)
echo.
pause
