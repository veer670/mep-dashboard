@echo off
title MEP Dashboard
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 9611
pause
