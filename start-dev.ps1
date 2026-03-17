Write-Host "Iniciando base de datos..."
docker compose up -d

Write-Host "Iniciando backend..."
Start-Process powershell -ArgumentList "cd backend/auth-user-service; ./mvnw spring-boot:run"

Write-Host "Iniciando frontend..."
Start-Process powershell -ArgumentList "cd frontend; npm run dev"

Write-Host "Sistema iniciado"
