# Sobe o ambiente local (banco + migrations + seed + Next.js) em http://localhost:3000
# Uso: .\scripts\dev.ps1          (Ctrl+C para parar)
#      .\scripts\dev.ps1 down     (remove os containers e mantem os dados)
#      .\scripts\dev.ps1 down -v  (apaga tambem o banco local)
$root = Split-Path $PSScriptRoot -Parent
$command = if ($args.Count) { $args } else { @('up') }
$compose = @('compose', '-f', 'docker-compose.dev.yml') + $command

if (Get-Command docker -ErrorAction SilentlyContinue) {
    Push-Location $root
    try { docker @compose } finally { Pop-Location }
} else {
    # Sem Docker no Windows: usa o Docker instalado na distribuicao padrao do WSL
    wsl.exe --cd $root -- docker @compose
}
exit $LASTEXITCODE
