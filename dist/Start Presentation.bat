@echo off
rem Opens the presentation full screen in Chrome, or Edge if Chrome is not installed.
rem Works offline and from any folder or USB drive. Nothing is installed.
rem To leave: Alt+F4.
setlocal
set "PAGE=%~dp0index.html"
rem A separate profile, so an already open browser, its tabs and its pop-ups stay out of the way.
set "PROFILE=%TEMP%\SweetUPresentation"
set "BROWSER="
for %%B in (
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
  "%LocalAppData%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
) do if not defined BROWSER if exist %%B set "BROWSER=%%~B"

if not defined BROWSER (
  start "" "%PAGE%"
  exit /b
)
start "" "%BROWSER%" --user-data-dir="%PROFILE%" --no-first-run --no-default-browser-check --disable-session-crashed-bubble --disable-features=Translate --autoplay-policy=no-user-gesture-required --start-fullscreen --app="file:///%PAGE:\=/%"
