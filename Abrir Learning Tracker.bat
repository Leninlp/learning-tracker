@echo off
rem Abre Learning Tracker en el navegador (Brave si esta instalado, si no el navegador predeterminado)
set "APP=%~dp0index.html"
set "BRAVE=%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe"
if not exist "%BRAVE%" set "BRAVE=%ProgramFiles(x86)%\BraveSoftware\Brave-Browser\Application\brave.exe"
if not exist "%BRAVE%" set "BRAVE=%LocalAppData%\BraveSoftware\Brave-Browser\Application\brave.exe"
if exist "%BRAVE%" (
  start "" "%BRAVE%" "%APP%"
) else (
  start "" "%APP%"
)
