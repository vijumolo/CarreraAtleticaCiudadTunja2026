@echo off
title Carrera Atletica Tunja - Servidor Local

:: Ensure the working directory is the folder where the bat file is located
cd /d "%~dp0"

echo =======================================================================
echo    CARRERA ATLETICA CIUDAD DE TUNJA - APP DE RESULTADOS Y DIPLOMAS
echo =======================================================================
echo.
echo [1/2] Iniciando el servidor web local en el puerto 8000...
echo [2/2] Abriendo la aplicacion en su navegador web...
echo.
echo Presione CTRL+C en esta ventana para detener el servidor cuando termine.
echo.

:: Open default browser to the local server
start "" "http://localhost:8000"

:: Start the Custom Python Web Server
python servidor.py

pause
