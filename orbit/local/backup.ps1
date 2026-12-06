# Bën një backup të Orbit lokal.
# Përdorim:  powershell -ExecutionPolicy Bypass -File .\backup.ps1
#
# Orbit ndalet për pak sekonda, sepse me SQLite backup-i nga CLI
# bëhet vetëm kur serveri nuk është duke punuar (sipas dokumentacionit të Orbit).

Set-Location $PSScriptRoot

$cfg = @{}
Get-Content .env | ForEach-Object {
    if ($_ -match '^\s*([A-Z_]+)=(.*)$') { $cfg[$Matches[1]] = $Matches[2].Trim() }
}
$env:ORBIT_APP_KEY = $cfg['ORBIT_APP_KEY']
$image = "ghcr.io/coollabsio/orbit:$($cfg['ORBIT_VERSION'])"

docker stop orbit-local-orbit-1 | Out-Null

docker run --rm --read-only --tmpfs /tmp `
    -e ORBIT_ENV=production `
    -e ORBIT_PUBLIC_ORIGIN=https://localhost `
    -e ORBIT_TRUSTED_PROXIES=127.0.0.1/32,172.30.0.2/32 `
    -e ORBIT_APP_KEY `
    -v orbit-local_orbit-data:/var/lib/orbit `
    -v orbit-local_orbit-backups:/var/backups/orbit `
    $image backup create

docker start orbit-local-orbit-1 | Out-Null

Write-Host ''
Write-Host 'Backup-et ekzistuese:'
Start-Sleep -Seconds 5
docker exec orbit-local-orbit-1 /orbit backup list
