# Nis Orbit lokalisht në këtë kompjuter, në https://localhost
# Përdorim:  powershell -ExecutionPolicy Bypass -File .\start.ps1
#
# Bën të njëjtën gjë si compose.yaml, por vetëm me "docker run",
# sepse "docker compose up" ngecte në këtë kompjuter.
# Të dhënat ruhen në volumet "orbit-local_*" dhe nuk fshihen kur e rinisni.

Set-Location $PSScriptRoot

# Lexo ORBIT_VERSION dhe ORBIT_APP_KEY nga .env
$cfg = @{}
Get-Content .env | ForEach-Object {
    if ($_ -match '^\s*([A-Z_]+)=(.*)$') { $cfg[$Matches[1]] = $Matches[2].Trim() }
}
if (-not $cfg['ORBIT_APP_KEY'] -or -not $cfg['ORBIT_VERSION']) {
    Write-Error 'Mungon ORBIT_APP_KEY ose ORBIT_VERSION te .env'
    exit 1
}
# Çelësi kalon si variabël mjedisi, që të mos duket në listën e proceseve.
$env:ORBIT_APP_KEY = $cfg['ORBIT_APP_KEY']
$image = "ghcr.io/coollabsio/orbit:$($cfg['ORBIT_VERSION'])"
$net = 'orbit-local_backend'

# Rrjeti: Caddy ka gjithmonë 172.30.0.2, kontejnerët e tjerë marrin adresa nga .128 e lart.
if (-not (docker network ls -q --filter "name=^$net$")) {
    docker network create --subnet 172.30.0.0/24 --ip-range 172.30.0.128/25 $net | Out-Null
}

# Hiq kontejnerët e vjetër (të dhënat mbeten në volume).
foreach ($c in 'orbit-local-proxy-1', 'orbit-local-orbit-1') {
    if (docker ps -aq --filter "name=^$c$") { docker rm -f $c | Out-Null }
}

# Caddy: HTTPS me certifikatë lokale, përcjell te Orbit.
docker run -d --name orbit-local-proxy-1 --restart unless-stopped `
    --network $net --ip 172.30.0.2 `
    -p 127.0.0.1:443:443 `
    -v orbit-local_caddy-data:/data -v orbit-local_caddy-config:/config `
    caddy:2-alpine `
    caddy reverse-proxy --from localhost --to orbit:8080 --internal-certs | Out-Null

# Orbit
docker run -d --name orbit-local-orbit-1 --restart unless-stopped `
    --read-only --tmpfs '/tmp:size=64m,mode=1777' --cap-drop ALL --security-opt no-new-privileges `
    --stop-timeout 40 `
    --network $net --network-alias orbit `
    -e ORBIT_ENV=production `
    -e ORBIT_PUBLIC_ORIGIN=https://localhost `
    -e ORBIT_TRUSTED_PROXIES=127.0.0.1/32,172.30.0.2/32 `
    -e ORBIT_APP_KEY `
    -v orbit-local_orbit-data:/var/lib/orbit `
    -v orbit-local_orbit-backups:/var/backups/orbit `
    $image | Out-Null

docker ps --filter 'name=orbit-local' --format '{{.Names}}  {{.Status}}'

# Ruaj certifikatën lokale të Caddy-t (duhet për lidhjen me Claude Code).
# Caddy e krijon në nisjen e parë, ndaj presim pak nëse mungon.
$crt = Join-Path $PSScriptRoot 'caddy-local-root.crt'
if (-not (Test-Path $crt)) {
    for ($i = 0; $i -lt 10 -and -not (Test-Path $crt); $i++) {
        Start-Sleep -Seconds 2
        docker cp orbit-local-proxy-1:/data/caddy/pki/authorities/local/root.crt $crt 2>$null | Out-Null
    }
}

Write-Host ''
Write-Host 'Orbit: https://localhost'
