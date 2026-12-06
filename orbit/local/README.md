# Orbit lokal (në këtë kompjuter)

Orbit punon në Docker në këtë kompjuter, në **https://localhost**, derisa ta kalojmë në server.

- **Versioni:** 0.5.1 (te `.env`)
- **Të dhënat:** në volumet Docker `orbit-local_orbit-data` dhe `orbit-local_orbit-backups`. Nuk fshihen kur ndalni ose rinisni kontejnerët.
- **Aksesi:** vetëm nga ky kompjuter. Kolegu nuk mund ta hapë.

## Nisja e parë (në një kompjuter të ri)

Kërkon Docker Desktop.

```powershell
# 1. Krijoni .env nga shablloni
Copy-Item .env.example .env

# 2. Krijoni çelësin dhe vendoseni te .env si ORBIT_APP_KEY=...
$b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)

# 3. Nisni Orbit
powershell -ExecutionPolicy Bypass -File .\start.ps1

# 4. Linku për krijimin e llogarisë root
docker logs orbit-local-orbit-1 2>&1 | Select-String 'setup'
```

Linku i konfigurimit skadon pas njëfarë kohe. Nëse Orbit thotë "The setup token is invalid or expired", krijoni një të ri:

```powershell
docker stop orbit-local-orbit-1
$env:ORBIT_APP_KEY = (Select-String -Path .env -Pattern '^ORBIT_APP_KEY=(.*)$').Matches[0].Groups[1].Value
docker run --rm --read-only --tmpfs /tmp -e ORBIT_ENV=production -e ORBIT_PUBLIC_ORIGIN=https://localhost `
  -e ORBIT_TRUSTED_PROXIES=127.0.0.1/32,172.30.0.2/32 -e ORBIT_APP_KEY `
  -v orbit-local_orbit-data:/var/lib/orbit ghcr.io/coollabsio/orbit:0.5.1 setup-token rotate
docker start orbit-local-orbit-1
```

## ⚠️ Çelësi sekret

Skedari `.env` përmban `ORBIT_APP_KEY`. **Kopjojeni në password manager tani.**

- Me të enkriptohen backup-et.
- **Kur të kalojmë në server, serveri duhet të përdorë të njëjtin çelës**, përndryshe backup-i lokal nuk hapet dot atje.
- Mos e dërgoni me chat ose email.

## Përdorimi i përditshëm

| Çfarë | Komanda (në PowerShell, te kjo dosje) |
|---|---|
| Nis / rinis | `powershell -ExecutionPolicy Bypass -File .\start.ps1` |
| Ndalo | `docker stop orbit-local-orbit-1 orbit-local-proxy-1` |
| Nis pas ndalimit | `docker start orbit-local-proxy-1 orbit-local-orbit-1` |
| Statusi | `docker ps --filter name=orbit-local` |
| Logjet | `docker logs -f orbit-local-orbit-1` |

Kontejnerët kanë `--restart unless-stopped`, kështu që nisen vetë kur hapet Docker Desktop (nëse nuk i keni ndalur me dorë).

> `compose.yaml` është ruajtur si referencë, por `docker compose up` ngecte në këtë kompjuter. Prandaj përdoret `start.ps1`, që bën të njëjtën gjë me `docker run`.

## Paralajmërimi i certifikatës në shfletues

Caddy përdor një certifikatë lokale, kështu që shfletuesi shfaq "Your connection is not private". Klikoni **Advanced → Proceed to localhost**. Kjo duhet vetëm një herë.

Për ta hequr paralajmërimin përgjithmonë, mund t'i besoni certifikatës lokale të Caddy-t (vetëm për përdoruesin tuaj):

```powershell
Import-Certificate -FilePath .\caddy-local-root.crt -CertStoreLocation Cert:\CurrentUser\Root
```

Windows do t'ju pyesë për konfirmim. Kjo i thotë kompjuterit t'i besojë çdo certifikate që lëshon Caddy-ja lokale. Hiqeni kur të mos e përdorni më Orbit lokalisht.

## Lidhja me Claude Code (MCP)

Claude Code nuk i beson certifikatës lokale vetvetiu. Ndiqni këto hapa:

```powershell
# 1. Thuaji Node-it (që përdor Claude Code) t'i besojë certifikatës së Caddy-t
[Environment]::SetEnvironmentVariable('NODE_EXTRA_CA_CERTS', "$PWD\caddy-local-root.crt", 'User')

# 2. Shto serverin MCP të Orbit
claude mcp add --scope user --transport http orbit https://localhost/mcp
```

Pastaj **mbyllni dhe rihapni VS Code** (që të lexohet variabla e re), shkruani `/mcp`, zgjidhni **orbit** dhe identifikohuni.

Kur të kalojmë në server, fshijeni lidhjen lokale (`claude mcp remove orbit --scope user`) dhe shtoni atë të serverit.

## Backup

```powershell
# Backup (Orbit duhet të ndalet, sepse SQLite përdoret nga serveri)
.\backup.ps1
```

Ose nga Orbit: **Admin → Backups**.

## Kalimi në server (më vonë)

Plani:

1. Kolegu e instalon Orbit në server me [deploy/INSTALIMI.md](../deploy/INSTALIMI.md), me **të njëjtin `ORBIT_APP_KEY`** që keni te `.env` dhe me **të njëjtin version ose më të ri** (0.5.1+).
2. Këtu bëni një backup të fundit (`.\backup.ps1`).
3. Kopjoni skedarin e backup-it nga volumi `orbit-local_orbit-backups` në server.
4. Në server, rikthejeni me `orbit backup restore <id>`.

Hapat 3 dhe 4 i kontrollojmë bashkë me dokumentacionin e Orbit kur të vijë koha. Gjithçka që krijoni tani kalon në server nëse rikthimi funksionon. Nëse jo, Claude mund ta rikrijojë strukturën (projektet, etiketat, dokumentet) shpejt përmes MCP.

## Fshirja e plotë

**Kjo fshin të gjitha të dhënat e Orbit lokal.** Bëjeni vetëm pasi gjithçka të jetë në server.

```powershell
docker rm -f orbit-local-orbit-1 orbit-local-proxy-1
docker network rm orbit-local_backend
docker volume rm orbit-local_orbit-data orbit-local_orbit-backups orbit-local_caddy-data orbit-local_caddy-config
```
