@echo off
cd /d "%~dp0"
title Med.Help Launcher
echo ========================================================
echo               MED.HELP APP LAUNCHER                     
echo ========================================================
echo.
echo [1/4] Freeing ports 4000, 5173, 5174, 5175...
call npm run free-ports
echo.
echo [2/4] Starting Med.Help API on port 4000...
start "Med.Help API - Port 4000" cmd /k "npm --prefix backend run server"
echo.
echo [3/4] Starting Med.Help Patient Site on port 5173...
start "Med.Help Patient Site - Port 5173" cmd /k "npm --prefix frontend run dev"
echo.
echo [4/4] Starting Med.Help Admin Portal on port 5174...
start "Med.Help Admin Portal - Port 5174" cmd /k "npm --prefix admin run dev"
echo.
echo All three apps have been started in separate terminal windows.
echo - Backend API:    http://localhost:4000/api/health
echo - Patient Site:   http://localhost:5173
echo - Admin Portal:   http://localhost:5174
echo ========================================================
