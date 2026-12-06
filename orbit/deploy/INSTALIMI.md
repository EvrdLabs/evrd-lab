# Instalimi i Orbit në serverin tonë

Udhëzues hap pas hapi për ta vënë Orbit në punë në serverin tonë. Komandat janë marrë nga dokumentacioni zyrtar i Orbit ([github.com/coollabsio/orbit](https://github.com/coollabsio/orbit), skedarët `docs/self-hosting.md` dhe `docs/self-hosting-sqlite.md`).

Koha: rreth 30 minuta.

Në këtë udhëzues `tasks.kompania.com` është shembull. Zëvendësojeni kudo me subdomain-in tonë të vërtetë.

---

## Hapi 0: Kontrolloni serverin (5 minuta)

Hyni në server me SSH dhe ekzekutoni:

```bash
# Sistemi, RAM-i dhe disku
cat /etc/os-release | head -2
free -h
df -h /

# A është instaluar Docker?
docker --version
docker compose version

# A po i përdor dikush portat 80 dhe 443?
sudo ss -tlnp | grep -E ':(80|443)\s'

# A është i lirë rrjeti 172.30.0.0/24 (e përdor Orbit)?
ip route | grep 172.30. || echo "172.30.x i lirë"
```

**Si t'i lexoni rezultatet:**

| Rezultati | Çfarë do të thotë |
|---|---|
| `docker: command not found` | Instaloni Docker (hapi 2) |
| Komanda `ss` nuk shfaq asgjë | Portat 80/443 janë të lira → ndiqni **Rrugën A** |
| Komanda `ss` shfaq `nginx`, `caddy`, `traefik` ose `coolify-proxy` | Serveri ka tashmë një proxy → ndiqni **Rrugën B** |
| `ip route` shfaq diçka me `172.30.` | Rrjeti është i zënë. Na tregoni para se të vazhdoni |

---

## Hapi 1: DNS

Te regjistruesi i domain-it (ose te Cloudflare), shtoni:

| Lloji | Emri | Vlera |
|---|---|---|
| A | `tasks` | IP-ja e serverit |

Nëse përdorni Cloudflare, lëreni fillimisht **pa proxy** (re gri, "DNS only"), që Caddy ta marrë certifikatën pa probleme.

Kontrolloni nga kompjuteri juaj (mund të duhen disa minuta):

```bash
nslookup tasks.kompania.com
```

Duhet të shfaqet IP-ja e serverit.

---

## Hapi 2: Docker dhe firewall-i

**Nëse Docker mungon**, instalojeni me skriptin zyrtar:

```bash
curl -fsSL https://get.docker.com | sudo sh
```

**Firewall-i:** portat 80 dhe 443 duhet të jenë të hapura.

```bash
# Nëse përdorni ufw:
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

Nëse serveri është në Hetzner dhe keni **Cloud Firewall** në panelin e tyre, hapini edhe atje portat 80 dhe 443.

---

## Hapi 3: Krijoni çelësin sekret

> **E rëndësishme:** Orbit po përdoret tashmë lokalisht (shih `local/README.md`). Që të dhënat lokale të kalojnë në server, **mos krijoni çelës të ri**. Përdorni `ORBIT_APP_KEY` nga skedari `local/.env` (ose nga password manager-i). Backup-i lokal hapet vetëm me atë çelës. Përdorni gjithashtu **versionin 0.5.1 ose më të ri** të Orbit.

Vetëm nëse nisni nga e para, pa të dhëna lokale:

```bash
openssl rand -base64 32
```

**Ruajeni menjëherë këtë çelës në password manager** (Bitwarden/1Password), me emrin "Orbit – ORBIT_APP_KEY".

- Me të enkriptohen backup-et dhe sekretet në Orbit.
- **Nëse humbet, backup-et nuk mund të rikthehen më.**
- Mos e ruani vetëm në server.

---

## Rruga A: Serveri është bosh (portat 80/443 të lira) – E REKOMANDUAR

Përdor setup-in zyrtar me Docker Compose. Përfshin Caddy-n, që merr dhe rinovon certifikatën HTTPS automatikisht.

```bash
# 1. Shkarkoni Orbit
cd /opt
sudo git clone https://github.com/coollabsio/orbit.git
sudo chown -R $USER:$USER /opt/orbit
cd /opt/orbit

# 2. Krijoni skedarin e konfigurimit
cp deploy/.env.example deploy/.env
chmod 600 deploy/.env
nano deploy/.env
```

Në `deploy/.env` plotësoni këto tre rreshta. Pjesën tjetër lëreni siç është.

```bash
ORBIT_DOMAIN=tasks.kompania.com          # PA https://
ORBIT_APP_KEY=<çelësi nga hapi 3>
ORBIT_IMAGE=ghcr.io/coollabsio/orbit:latest
```

> Këshillë: në vend të `latest`, vendosni versionin e saktë nga faqja [Releases](https://github.com/coollabsio/orbit/releases) (p.sh. `ghcr.io/coollabsio/orbit:0.4.1`). Kështu e dini gjithmonë cilin version keni dhe përditësoni kur vendosni ju.

```bash
# 3. Nisni Orbit
docker compose --env-file deploy/.env -f deploy/compose.yaml pull
docker compose --env-file deploy/.env -f deploy/compose.yaml up -d --no-build

# 4. Kontrolloni që të dy kontejnerët (orbit dhe proxy) janë "running" / "healthy"
docker compose --env-file deploy/.env -f deploy/compose.yaml ps

# 5. Kontrolloni konfigurimin
docker compose --env-file deploy/.env -f deploy/compose.yaml run --rm orbit config check
```

Hapni në shfletues: `https://tasks.kompania.com/health/ready`. Nëse hapet pa gabim, Orbit punon.

**Linku i konfigurimit të parë:**

```bash
docker compose --env-file deploy/.env -f deploy/compose.yaml logs orbit | grep 'setup URL'
```

Vazhdoni te **Pas instalimit** më poshtë.

> Nëse `docker` kërkon `sudo`, shtojeni para çdo komande, ose shtoni përdoruesin te grupi docker: `sudo usermod -aG docker $USER` (pastaj dilni dhe hyni sërish në SSH).

---

## Rruga B: Serveri ka tashmë nginx / Caddy / Traefik

Këtu Orbit punon si një kontejner i vetëm, i dukshëm vetëm brenda serverit (`127.0.0.1:8080`). Proxy-t që keni i shtoni një site të ri.

> Nëse serveri përdor **Coolify**, mos e ndiqni këtë rrugë. Na tregoni dhe e përshtatim për Coolify.

```bash
# 1. Kontrolloni IP-në e gateway-t të Docker (zakonisht 172.17.0.1)
docker network inspect bridge -f '{{(index .IPAM.Config 0).Gateway}}'

# 2. Krijoni skedarin e konfigurimit
sudo mkdir -p /etc/orbit
sudo tee /etc/orbit/orbit.env >/dev/null <<EOF
ORBIT_PUBLIC_ORIGIN=https://tasks.kompania.com
ORBIT_TRUSTED_PROXIES=127.0.0.1/32,172.17.0.1/32
ORBIT_APP_KEY=<çelësi nga hapi 3>
EOF
sudo chmod 600 /etc/orbit/orbit.env
```

Nëse gateway-i nga komanda 1 nuk është `172.17.0.1`, ndryshojeni te `ORBIT_TRUSTED_PROXIES`.

```bash
# 3. Nisni Orbit
docker run -d --name orbit --restart unless-stopped \
  --read-only --tmpfs /tmp:size=64m --cap-drop ALL --security-opt no-new-privileges \
  --env-file /etc/orbit/orbit.env \
  -p 127.0.0.1:8080:8080 \
  -v orbit-data:/var/lib/orbit \
  -v orbit-backups:/var/backups/orbit \
  ghcr.io/coollabsio/orbit:latest

# 4. Kontrolloni
docker ps --filter name=orbit --format '{{.Status}}'
docker exec orbit /orbit config check
```

**Kujdes:** porta duhet të jetë `127.0.0.1:8080:8080`, jo `8080:8080`. Përndryshe Orbit hapet drejtpërdrejt në internet.

### Shtoni site-in te proxy

**Nëse keni Caddy** (`/etc/caddy/Caddyfile`):

```
tasks.kompania.com {
    reverse_proxy 127.0.0.1:8080
}
```

Pastaj: `sudo systemctl reload caddy`

**Nëse keni nginx** (`/etc/nginx/sites-available/orbit`):

```nginx
server {
    listen 80;
    server_name tasks.kompania.com;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        # WebSocket (chat dhe redaktimi i përbashkët)
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
        client_max_body_size 50m;
    }
}
```

Pastaj:

```bash
sudo ln -s /etc/nginx/sites-available/orbit /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d tasks.kompania.com    # certifikata HTTPS
```

**Linku i konfigurimit të parë:**

```bash
docker logs orbit 2>&1 | grep 'setup URL'
```

---

## Pas instalimit (10 minuta)

1. **Hapni linkun e konfigurimit** dhe krijoni **llogarinë root**. Ky është super admin-i, i vetmi që hap **Admin**. E krijon personi që do ta menaxhojë Orbit-in.
2. **Krijoni workspace-in** e kompanisë.
3. **Backup-et automatike:** Admin → Storage → automatic backups → **daily**.
4. **Ftoni kolegun** si **Member**. Pa server email-i, ftesa jepet si link: dërgojeni me mesazh.
5. **Aktivizoni 2FA** për të dy llogaritë, nëse ofrohet te cilësimet e llogarisë.
6. **Plotësoni faqen "Servers & hosting"** me të dhënat e këtij serveri dhe vendin e `ORBIT_APP_KEY` në password manager.

Nëse linku i konfigurimit humbet para se të krijoni llogarinë:

```bash
# Rruga A
docker compose --env-file deploy/.env -f deploy/compose.yaml stop orbit
docker compose --env-file deploy/.env -f deploy/compose.yaml run --rm orbit setup-token rotate
docker compose --env-file deploy/.env -f deploy/compose.yaml start orbit

# Rruga B
docker stop orbit
docker run --rm --env-file /etc/orbit/orbit.env -v orbit-data:/var/lib/orbit ghcr.io/coollabsio/orbit:latest setup-token rotate
docker start orbit
```

---

## Lidhja me Claude Code (MCP)

Kështu Claude mund të krijojë projekte, taske dhe dokumente në Orbit. Çdonjëri nga ne e bën në kompjuterin e vet:

```bash
claude mcp add --scope user --transport http orbit https://tasks.kompania.com/mcp
```

Pastaj hapni Claude Code, shkruani `/mcp`, zgjidhni **orbit** dhe identifikohuni: hyni në Orbit, zgjidhni workspace-in dhe projektet, dhe lejoni aksesin.

Aksesin e hiqni kur të doni: Account settings → Agentic → Connected apps.

---

## Backup-i manual dhe përditësimi

**Gjithmonë bëni backup para përditësimit.** Një version më i vjetër i Orbit nuk mund ta hapë databazën pasi ajo është përditësuar.

### Rruga A

```bash
cd /opt/orbit
C="docker compose --env-file deploy/.env -f deploy/compose.yaml"

# Backup
$C stop orbit
$C run --rm orbit backup create
$C start orbit
$C exec orbit /orbit backup list

# Përditësimi (pas backup-it)
git pull
$C pull
$C up -d --no-build
```

### Rruga B

```bash
# Backup
docker stop orbit
docker run --rm --read-only --tmpfs /tmp --env-file /etc/orbit/orbit.env \
  -v orbit-data:/var/lib/orbit -v orbit-backups:/var/backups/orbit \
  ghcr.io/coollabsio/orbit:latest backup create
docker start orbit

# Përditësimi (pas backup-it)
docker pull ghcr.io/coollabsio/orbit:latest
docker stop orbit && docker rm orbit
# pastaj ekzekutoni sërish komandën "docker run" nga Rruga B, hapi 3
```

**Backup-et ruhen në të njëjtin disk me Orbit.** Nëse serveri prishet, humbasin bashkë. Kopjojini rregullisht jashtë serverit, p.sh. në Hetzner Storage Box ose S3 (Admin → Storage).

---

## Kur diçka nuk punon

| Problemi | Çfarë të kontrolloni |
|---|---|
| `invalid mount path: 'mode=1777' mount path must be absolute` | Te `deploy/compose.yaml`, vendosni thonjëza te rreshti tmpfs: `tmpfs: ['/tmp:size=64m,mode=1777']`. Pa thonjëza, YAML-i e ndan te presja. Na ndodhi në instalimin lokal |
| Kontejneri `proxy` nuk niset: `Address already in use` | Kontejneri `orbit` ka zënë adresën `172.30.0.2` që i takon Caddy-t. Te `deploy/compose.yaml`, nën `subnet: 172.30.0.0/24` shtoni rreshtin `ip_range: 172.30.0.128/25`, pastaj `down` dhe `up -d --no-build`. Na ndodhi në instalimin lokal |
| Orbit nuk niset | `logs orbit`. Shpesh shkaku është një variabël `ORBIT_*` e shkruar gabim: Orbit refuzon të niset me variabla që nuk i njeh |
| Faqja nuk hapet | DNS (`nslookup`), firewall-i (80/443), `ps` për statusin e kontejnerëve |
| Gabim certifikate | DNS duhet të tregojë te serveri; me Cloudflare, provoni "DNS only" |
| Hapet, por chat-i ose redaktimi live nuk punon | Proxy nuk kalon WebSocket. Shihni konfigurimin e nginx më lart |
| "Untrusted proxy" ose gabim origjine | `ORBIT_PUBLIC_ORIGIN` duhet të jetë saktësisht URL-ja që hapni; `ORBIT_TRUSTED_PROXIES` duhet të përmbajë IP-në e proxy-t |

```bash
# Logjet
docker compose --env-file deploy/.env -f deploy/compose.yaml logs -f orbit   # Rruga A
docker logs -f orbit                                                         # Rruga B

# Kontrolli i konfigurimit
docker compose --env-file deploy/.env -f deploy/compose.yaml run --rm orbit config check   # Rruga A
docker exec orbit /orbit config check                                                      # Rruga B
```
