@echo off
setlocal

REM Lightweight npm shim for environments without global npm.
REM Delegates common commands to Yarn (via portable Node corepack).

set "ROOT=%~dp0"
set "COREPACK=%ROOT%tools\node-v20.19.0-win-x64\corepack.cmd"

if not exist "%COREPACK%" (
  echo [npm.cmd] Portable corepack not found: "%COREPACK%"
  echo [npm.cmd] Please ensure tools\node-v20.19.0-win-x64 exists.
  exit /b 1
)

if "%~1"=="" (
  "%COREPACK%" yarn --version
  exit /b %ERRORLEVEL%
)

REM npm run <script> -> yarn <script>
if /i "%~1"=="run" (
  if "%~2"=="" (
    "%COREPACK%" yarn run
    exit /b %ERRORLEVEL%
  )
  "%COREPACK%" yarn %2 %3 %4 %5 %6 %7 %8 %9
  exit /b %ERRORLEVEL%
)

REM npm install -> yarn install
if /i "%~1"=="install" (
  "%COREPACK%" yarn install
  exit /b %ERRORLEVEL%
)

REM npm ci -> yarn install --frozen-lockfile
if /i "%~1"=="ci" (
  "%COREPACK%" yarn install --frozen-lockfile
  exit /b %ERRORLEVEL%
)

REM Fallback: pass through to yarn
"%COREPACK%" yarn %*
exit /b %ERRORLEVEL%

