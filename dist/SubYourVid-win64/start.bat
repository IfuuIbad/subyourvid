@echo off
setlocal

set "INSTALL_DIR=%~dp0"
if not defined SUBYOURVID_DATA_DIR set "SUBYOURVID_DATA_DIR=%LOCALAPPDATA%\SubYourVid"
set "DATA_DIR=%SUBYOURVID_DATA_DIR%"
set "EXE=%INSTALL_DIR%subyourvid.exe"

if not exist "%DATA_DIR%" mkdir "%DATA_DIR%"

robocopy "%INSTALL_DIR%public" "%DATA_DIR%\public" /E /NFL /NDL /NJH /NJS /NP >nul
if %errorlevel% geq 8 goto :error
robocopy "%INSTALL_DIR%resources" "%DATA_DIR%\resources" /E /NFL /NDL /NJH /NJS /NP >nul
if %errorlevel% geq 8 goto :error
copy /Y "%INSTALL_DIR%.env.example" "%DATA_DIR%\.env.example" >nul

cd /d "%DATA_DIR%"

if not exist "%DATA_DIR%\.env" (
    echo Setting up SubYourVid for the first time...
    "%EXE%" key:generate
    if errorlevel 1 goto :error
)

"%EXE%" app:bootstrap
if errorlevel 1 goto :error

"%EXE%" migrate --force
if errorlevel 1 goto :error

set "PATH=%DATA_DIR%\bin;%PATH%"

start "SubYourVid - server" "%EXE%"
start "SubYourVid - queue worker" "%EXE%" queue:work

echo Waiting for SubYourVid to start...
timeout /t 3 /nobreak >nul

start "" "http://127.0.0.1:8000"

echo.
echo SubYourVid is running at http://127.0.0.1:8000
echo Close the two console windows above to stop it.
endlocal
exit /b 0

:error
echo.
echo Terjadi masalah saat menyiapkan SubYourVid. Lihat pesan di atas.
pause
exit /b 1
