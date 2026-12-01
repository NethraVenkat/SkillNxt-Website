@echo off
cd /d "%~dp0"
title SkillNxT website
echo Building the SkillNxT website...
call npm run build
if errorlevel 1 (echo Build failed. & pause & exit /b 1)
echo.
echo SkillNxT is running at http://localhost:3000  (close this window to stop it)
call npm start
pause
