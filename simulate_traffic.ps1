$base_url = "http://localhost:8080"
$methods = @("GET", "POST")
$paths = @("/products", "/search", "/login", "/home", "/contact")
$user_agents = @(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)",
    "curl/7.68.0"
)

function Get-RandomIP {
    return "$(Get-Random -Minimum 1 -Maximum 255).$(Get-Random -Minimum 1 -Maximum 255).$(Get-Random -Minimum 1 -Maximum 255).$(Get-Random -Minimum 1 -Maximum 255)"
}

Write-Host "Starting Traffic Simulation..." -ForegroundColor Cyan

# 1. Generate Normal Traffic (Random IPs)
Write-Host "Generating NORMAL traffic..." -ForegroundColor Green
1..10 | ForEach-Object {
    $ip = Get-RandomIP
    $method = $methods | Get-Random
    $path = $paths | Get-Random
    $ua = $user_agents | Get-Random
    
    # Use curl.exe for reliability
    curl.exe -s -o $null -X $method "$base_url$path" -H "X-Forwarded-For: $ip" -H "User-Agent: $ua"
    Write-Host "[$method] $path from $ip"
    Start-Sleep -Milliseconds (Get-Random -Minimum 100 -Maximum 500)
}

# 2. Generate Attacks (Specific Attacker IPs)
$attacker1 = "203.0.113.55"
$attacker2 = "192.168.1.66"

Write-Host "`nGenerating ATTACK traffic..." -ForegroundColor Red

# SQL Injection from Attacker 1
Write-Host "SQL Injection from $attacker1"
# curl quotes for URL are important
curl.exe -s -o $null "$base_url/search?q=' OR 1=1" -H "X-Forwarded-For: $attacker1"
Start-Sleep -Milliseconds 200
curl.exe -s -o $null -X POST "$base_url/login" -d "user=admin'--" -H "X-Forwarded-For: $attacker1"

# XSS from Attacker 2
Write-Host "XSS from $attacker2"
curl.exe -s -o $null "$base_url/products?id=<script>alert(1)</script>" -H "X-Forwarded-For: $attacker2"

# 3. Mixed Traffic
Write-Host "`nGenerating MIXED traffic..." -ForegroundColor Yellow
1..5 | ForEach-Object {
    $ip = Get-RandomIP
    curl.exe -s -o $null "$base_url/products" -H "X-Forwarded-For: $ip"
}

Write-Host "`nSimulation Complete." -ForegroundColor Cyan
