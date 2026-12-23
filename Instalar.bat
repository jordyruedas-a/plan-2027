@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"
title Instalar - Plan 2027
set "LOG=%~dp0instalacion.log"
set "FALLO=0"
echo ==== Plan 2027 ==== > "%LOG%"
echo Fecha: %date% %time% >> "%LOG%"
ver >> "%LOG%"
echo.
echo  ============================================
echo   Instalador de Plan 2027
echo   (no necesitas tener nada instalado antes)
echo  ============================================
echo.
goto :main

:refrescar
for /f "usebackq delims=" %%P in (`powershell -NoProfile -Command "[Environment]::GetEnvironmentVariable('Path','Machine')+';'+[Environment]::GetEnvironmentVariable('Path','User')"`) do set "PATH=%%P;%PATH%"
exit /b 0

:winget
rem uso: call :winget IdDelPaquete Nombre
where winget >nul 2>&1
if errorlevel 1 (
  echo [!] No se encontro winget ^(Windows 10/11 con "Instalador de aplicacion"^). Instala %2 a mano y vuelve a ejecutar.
  echo winget no disponible, falta %2 >> "%LOG%"
  set "FALLO=1"
  exit /b 1
)
echo  - Instalando %2 con winget ^(puede tardar unos minutos^)...
winget install -e --id %1 --silent --accept-package-agreements --accept-source-agreements >> "%LOG%" 2>&1
call :refrescar
exit /b 0

:main

rem ---------- Python ----------
set "PY="
python --version >nul 2>&1 && set "PY=python"
if not defined PY ( py -3 --version >nul 2>&1 && set "PY=py -3" )
if not defined PY (
  if not defined INSTALAR_PRUEBA call :winget Python.Python.3.12 "Python 3.12"
  python --version >nul 2>&1 && set "PY=python"
  if not defined PY ( py -3 --version >nul 2>&1 && set "PY=py -3" )
)
if not defined PY (
  echo [X] No se pudo instalar Python. Instalalo desde https://www.python.org/downloads/ ^(marca "Add to PATH"^) y repite.
  echo Python no disponible >> "%LOG%"
  goto :error
)
echo  - Python listo: & %PY% --version
if not exist ".venv\Scripts\python.exe" (
  echo  - Creando entorno virtual .venv ...
  %PY% -m venv .venv >> "%LOG%" 2>&1
  if errorlevel 1 goto :error
)
set "VPY=%~dp0.venv\Scripts\python.exe"
"%VPY%" -m pip install --upgrade pip >> "%LOG%" 2>&1
rem sin librerias externas

rem ---------- Acceso directo ----------
if not defined INSTALAR_PRUEBA powershell -NoProfile -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\\Plan 2027.lnk');$s.TargetPath='%~dp0Iniciar.bat';$s.WorkingDirectory='%~dp0';$s.Save()" >> "%LOG%" 2>&1
echo.
echo  ============================================
echo   LISTO. Se abrira en tu navegador.
echo  ============================================
echo.
echo Instalacion terminada correctamente >> "%LOG%"
if not defined INSTALAR_PRUEBA pause
exit /b 0

:error
echo.
echo  [X] Algo fallo. Se copio un diagnostico al portapapeles:
echo      pegalo en el chat para que te ayuden.
(
  echo DIAGNOSTICO - Instalar Plan 2027
  echo Version del instalador: 1.0
  type "%LOG%"
) | clip
echo  Detalle completo en: %LOG%
if not defined INSTALAR_PRUEBA pause
exit /b 1
