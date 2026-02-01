$base_url = "http://localhost:8080"
$long_path = "/" + ("a" * 200) # 200 char path
$headers = @{}
# Add 20 extra headers
1..20 | ForEach-Object { $headers["X-Custom-$_"] = "dataset" }

Write-Host "Sending ML Anomaly Probe..." -ForegroundColor Magenta
Write-Host "Features: PathLen=200, Headers=20+ (Abnormal)" -ForegroundColor Gray

try {
    # Using curl for reliability
    $headerArgs = @()
    $headers.GetEnumerator() | ForEach-Object { $headerArgs += "-H"; $headerArgs += "$($_.Name): $($_.Value)" }
    
    # Execute
    $cmd = "curl.exe -s -o - -X GET $base_url$long_path $headerArgs"
    Write-Host "Cmd: curl ... (truncated)"
    Invoke-Expression $cmd | Out-Null
    
    Write-Host "Probe Sent. Check Dashboard for 'AI DETECTED' alert." -ForegroundColor Green
} catch {
    Write-Error "Failed to send probe: $_"
}
