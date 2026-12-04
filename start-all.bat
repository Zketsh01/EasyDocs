@echo off
echo Iniciando EasyDocs (Backend y Frontend)...
start "EasyDocs Backend" cmd /k "cd /d %~dp0backend && npm run dev"
start "EasyDocs Frontend" cmd /k "cd /d %~dp0front && npm run dev"
