@echo off
title Cinematic Travels - Local Launcher
echo Starting Cinematic Travels Backend (http://localhost:4000) and Frontend (http://localhost:3000)...
start "Cinematic Travels Backend" cmd /k "cd /d ""E:\Develpment\Web-Based\Travel Website\backend"" && npm run start:dev"
start "Cinematic Travels Frontend" cmd /k "cd /d ""E:\Develpment\Web-Based\Travel Website\frontend"" && npm run dev"
echo Both servers are starting in separate windows.
echo Open http://localhost:3000 in your browser (or double-click index.html).
pause
