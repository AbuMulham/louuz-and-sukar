@echo off
start "PHP Backend" cmd /k "php -S localhost:8000 -t backend"
start "React Frontend" cmd /k "cd frontend && node node_modules/vite/bin/vite.js --host"
timeout /t 3
start http://localhost:5173