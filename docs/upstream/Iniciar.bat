@echo off
cd /d "%~dp0"
if exist "..\..\Ceptyka.exe" (
 start "" "..\..\Ceptyka.exe"
 exit /b
)
if exist "..\..\TaigaPSP.exe" (
 start "" "..\..\TaigaPSP.exe"
 exit /b
)
if not exist "node_modules\electron\dist\electron.exe" call npm install
call npm start
