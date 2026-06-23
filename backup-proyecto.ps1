# backup-simple.ps1
# Solo excluye lo regenerable; incluye .env, configs, certificados, todo lo demás

$fecha = Get-Date -Format "yyyy-MM-dd_HHmm"
$destino = "C:\BACKUPS"
$nombre = "inpe-proyecto_$fecha.zip"
$rutaZip = Join-Path $destino $nombre

New-Item -ItemType Directory -Path $destino -Force | Out-Null
$temp = Join-Path $env:TEMP "inpe-bkp-$fecha"
if (Test-Path $temp) { Remove-Item -Recurse -Force $temp }
New-Item -ItemType Directory -Path $temp -Force | Out-Null

# Solo excluir lo que se reinstala automáticamente
$excluir = @("node_modules", "venv", "venb", ".next", "out", 
             "__pycache__", ".pytest_cache", ".git", "dist", "build")
$excluirArchivos = @("*.log", "*.pyc", "*.tsbuildinfo")

$proyectos = @("inpe-demo-web", "inpe-mvp-backend")

foreach ($p in $proyectos) {
    $origen = "C:\EXPEDIENTES\$p"
    if (-not (Test-Path $origen)) {
        Write-Host "  saltando $p (no existe)" -ForegroundColor Yellow
        continue
    }
    Write-Host "  copiando $p..." -ForegroundColor Green
    $dest = Join-Path $temp $p
    
    $xd = ($excluir | ForEach-Object { "/XD `"$_`"" }) -join " "
    $xf = ($excluirArchivos | ForEach-Object { "/XF `"$_`"" }) -join " "
    
    Invoke-Expression "robocopy `"$origen`" `"$dest`" /E /NFL /NDL /NJH /NJS /NC /NS /NP $xd $xf" | Out-Null
}

Compress-Archive -Path "$temp\*" -DestinationPath $rutaZip -CompressionLevel Optimal -Force
Remove-Item -Recurse -Force $temp

$mb = :Round((Get-Item $rutaZip).Length / 1MB, 2)
Write-Host ""
Write-Host "OK: $rutaZip ($mb MB)" -ForegroundColor Cyan
explorer $destino