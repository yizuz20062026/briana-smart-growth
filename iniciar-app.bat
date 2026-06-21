@echo off
title Briana Smart Growth - Port Forwarding

:: === 1. Verificar/Iniciar servidor WSL2 ===
echo [1/4] Iniciando servidor en WSL2...
wsl -u yizuzgj -e bash -c "cd ~/briana-smart-growth && nohup npm run dev -- --port 3003 > /tmp/briana.log 2>&1 &"
timeout /t 5 /nobreak >nul

:: === 2. Obtener IP de WSL2 ===
echo [2/4] Obteniendo IP de WSL2...
for /f %%i in ('wsl -e hostname -I') do set WSL_IP=%%i
echo WSL2 IP: %WSL_IP%

:: === 3. Configurar portproxy (forward Windows:3003 -> WSL2:3003) ===
echo [3/4] Configurando port forwarding...
netsh interface portproxy delete v4tov4 listenport=3003 >nul 2>&1
netsh interface portproxy add v4tov4 listenport=3003 listenaddress=0.0.0.0 connectport=3003 connectaddress=%WSL_IP%

:: === 4. Abrir puerto en firewall ===
echo [4/4] Abriendo firewall...
netsh advfirewall firewall add rule name="Briana Smart Growth 3003" dir=in action=allow protocol=TCP localport=3003 >nul 2>&1

:: === LISTO ===
cls
echo.
echo ============================================
echo    🦋 Briana Smart Growth - LISTO
echo ============================================
echo.
echo  Tu IP local:
ipconfig | findstr /i "IPv4"
echo.
echo  Abre en tu TABLET o CELULAR:
echo  http://(TU_IP):3003/app
echo.
echo  Ejemplo: http://192.168.1.6:3003/app
echo.
echo ============================================
echo  Presiona cualquier tecla para ver los logs...
pause >nul
wsl -e tail -f /tmp/briana.log
