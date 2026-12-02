@echo off
title MEP Dashboard
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 48611
pause
