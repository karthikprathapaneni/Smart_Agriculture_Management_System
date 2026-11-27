# start_servers.ps1 - Smart Agriculture System Multi-Service Launcher
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "Starting Smart Agriculture System on Localhost..." -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green

# 1. Start MySQL Server
Write-Host "`n[1/3] Starting MySQL 8.0 on port 3306..." -ForegroundColor Cyan
$mysqlArgs = "--datadir=""d:\Smart_Agriculture_Management_System\mysql_data"" --port=3306 --console"
$mysqlProcess = Start-Process -FilePath "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" -ArgumentList $mysqlArgs -PassThru -WindowStyle Minimized
Write-Host "MySQL process started with PID: $($mysqlProcess.Id)" -ForegroundColor Green

# Wait for MySQL to accept TCP connections
$connected = $false
for ($i = 0; $i -lt 15; $i++) {
    Start-Sleep -Seconds 1
    try {
        $tcp = New-Object System.Net.Sockets.TcpClient
        $tcp.Connect("127.0.0.1", 3306)
        $tcp.Close()
        $connected = $true
        break
    } catch {}
}

if ($connected) {
    Write-Host "MySQL is UP and listening on 127.0.0.1:3306!" -ForegroundColor Green
} else {
    Write-Host "Warning: MySQL took longer to respond. Proceeding..." -ForegroundColor Yellow
}

# 2. Start Spring Boot Backend
Write-Host "`n[2/3] Starting Spring Boot Backend on port 8080..." -ForegroundColor Cyan
$backendDir = "d:\Smart_Agriculture_Management_System\backend"
$javaCmd = "cmd.exe /c ""set JAVA_HOME=C:\Program Files\Java\jdk-26.0.2 && .\mvnw.cmd spring-boot:run"""
$backendProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c cd /d `"$backendDir`" && set JAVA_HOME=C:\Program Files\Java\jdk-26.0.2 && .\mvnw.cmd spring-boot:run" -PassThru -WindowStyle Minimized
Write-Host "Backend process launched with PID: $($backendProcess.Id)" -ForegroundColor Green

# 3. Start Vite Frontend
Write-Host "`n[3/3] Starting Vite React Frontend on port 5173..." -ForegroundColor Cyan
$frontendDir = "d:\Smart_Agriculture_Management_System\frontend"
$frontendProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c cd /d `"$frontendDir`" && npx vite --host 127.0.0.1 --port 5173" -PassThru -WindowStyle Minimized
Write-Host "Frontend process launched with PID: $($frontendProcess.Id)" -ForegroundColor Green

Write-Host "`n==========================================================" -ForegroundColor Green
Write-Host "All 3 services successfully launched!" -ForegroundColor Green
Write-Host "Frontend:  http://localhost:5173" -ForegroundColor Yellow
Write-Host "Backend:   http://localhost:8080" -ForegroundColor Yellow
Write-Host "MySQL:     127.0.0.1:3306" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Green
