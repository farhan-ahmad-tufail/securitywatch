Write-Host "Installing Python Dependencies..." -ForegroundColor Cyan
pip install -r ml-service/requirements.txt

Write-Host "Starting ML Service..." -ForegroundColor Green
python ml-service/app.py
