# Move Inventory AI to Raspberry Pi

**Date:** May 2026
**Target:** Raspberry Pi 5 running Debian/Ubuntu (where Hermes Agent lives)
**URL:** https://inventory.signpega.com
**Stack:** Docker Compose (following SecureVault AI pattern)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│  Raspberry Pi 5                                      │
│                                                       │
│  ┌─────────────────┐     ┌───────────────────────┐   │
│  │  Inventory AI    │     │  PostgreSQL 17        │   │
│  │  (Next.js 16)    │────▶│  + pgvector           │   │
│  │  :3000           │     │  :5432                │   │
│  └────────┬────────┘     └───────────────────────┘   │
│           │                                           │
│  ┌────────▼────────────────────────────────────┐     │
│  │  Cloudflare Tunnel (cloudflared)             │     │
│  │  inventory.signpega.com ──▶ localhost:3000   │     │
│  └─────────────────────────────────────────────┘     │
│                                                       │
│  ┌──────────────────────────────────────────────┐    │
│  │  Persistent Data (/home/pi/inventory-ai-data/) │   │
│  │  ├── postgresql/  (DB files)                  │   │
│  │  ├── uploads/     (item photos)               │   │
│  │  └── backups/    (pg_dump snapshots)          │   │
│  └──────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

### Services

| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| `app` | Custom Dockerfile | `127.0.0.1:3000` | Next.js 16 web app |
| `db` | `pgvector/pgvector:pg17` | `127.0.0.1:5432` | PostgreSQL + vector search |
| `backup` | `postgres:17-alpine` | — | Daily pg_dump cron |

### Ports (all bound to localhost only — exposed via Cloudflare Tunnel)

| Port | Service | Access |
|------|---------|--------|
| 3000 | Next.js app | `localhost:3000` (direct on Pi) |
| 5432 | PostgreSQL | `localhost:5432` (managed by Docker) |

---

## 2. Files Created

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Service definitions |
| `Dockerfile` | Multi-stage ARM64-compatible build |
| `Makefile` | Entry point for all operations |
| `.dockerignore` | Keep build context lean |
| `.env.example` | Template for environment variables |

---

## 3. Setup Instructions (Run on Pi, not inside Hermes)

### Step 1: Clone the repo

```bash
cd ~
git clone https://github.com/allan-2stars/inventoryAi.git inventory-ai
cd inventory-ai
```

### Step 2: Create environment file

```bash
cp .env.example .env
# Edit .env with your values:
# - SESSION_SECRET: generate with `openssl rand -hex 32`
# - OPENROUTER_API_KEY: your OpenRouter key
# - APP_URL: set to https://inventory.signpega.com after tunnel is up
nano .env
```

### Step 3: Create persistent data directories

```bash
sudo mkdir -p /home/pi/inventory-ai-data/{postgresql,uploads,backups}
sudo chown -R 1001:1001 /home/pi/inventory-ai-data/uploads
```

### Step 4: Build and start

```bash
make up
```

First build takes 3-5 minutes on Pi 5 (compiling sharp/bcrypt native modules).

### Step 5: Verify it's running

```bash
make verify
# Should show: HTTP 200
# Or open http://<pi-ip>:3000 in browser
```

### Step 6: Set up Cloudflare Tunnel

```bash
# Install cloudflared on the Pi
sudo apt update && sudo apt install -y cloudflared
# Or download ARM64 binary:
# wget https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm64
# sudo mv cloudflared-linux-arm64 /usr/local/bin/cloudflared
# sudo chmod +x /usr/local/bin/cloudflared

# Authenticate (opens browser — or use headless token)
cloudflared tunnel login

# Create a tunnel
cloudflared tunnel create inventory-ai
```

---

## 4. Cloudflare Tunnel Setup (Step-by-Step)

### Prerequisites
- Domain `signpega.com` is already added to Cloudflare (DNS managed by Cloudflare)
- You have a Cloudflare account

### Step 1: Install cloudflared on Pi

```bash
# Option A: apt (if available)
sudo apt install -y cloudflared

# Option B: manual ARM64 binary
wget https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm64
sudo mv cloudflared-linux-arm64 /usr/local/bin/cloudflared
sudo chmod +x /usr/local/bin/cloudflared
```

### Step 2: Authenticate

```bash
cloudflared tunnel login
```
This opens a browser. If running headless, you can also use a pre-created token from the Cloudflare Zero Trust dashboard.

### Step 3: Create the tunnel

```bash
cloudflared tunnel create inventory-ai
```
Save the tunnel UUID — you'll need it for the config file. A credentials JSON file is created at `~/.cloudflared/<uuid>.json`.

### Step 4: Create tunnel config

Create `~/.cloudflared/config.yml`:

```yaml
tunnel: inventory-ai
credentials-file: /home/pi/.cloudflared/<uuid>.json

ingress:
  - hostname: inventory.signpega.com
    service: http://localhost:3000
  - service: http_status:404
```

### Step 5: Configure DNS

```bash
cloudflared tunnel route dns inventory-ai inventory.signpega.com
```

### Step 6: Run the tunnel

```bash
# Test run
cloudflared tunnel run inventory-ai

# Install as system service (auto-start on boot)
sudo cloudflared service install
```

### Step 7: Update APP_URL in .env

Once tunnel is running, update `.env`:

```
APP_URL=https://inventory.signpega.com
```

Then restart:

```bash
make restart
```

---

## 5. First Run — App Setup

After deployment, visit https://inventory.signpega.com:

1. **First visit** → redirected to `/setup`
2. **Create a password**
3. **Save the 12-word recovery key** (shown once only — write it down!)
4. **Type "I HAVE SAVED IT"** to confirm
5. **Logged in** — start adding inventory items

---

## 6. Common Commands

```bash
make up        # Start everything
make down      # Stop everything
make restart   # Rebuild & restart app
make logs      # Follow logs
make verify    # Check if app responds
make backup    # Manual DB backup
make shell     # Bash inside app container
make db-shell  # psql inside database
```

---

## 7. Troubleshooting

### App won't start

```bash
docker compose logs app
```

### Database connection error

```bash
docker compose logs db
docker compose exec db pg_isready -U inventory
```

### Image upload fails

Check upload directory permissions:

```bash
ls -la /home/pi/inventory-ai-data/uploads/
sudo chown -R 1001:1001 /home/pi/inventory-ai-data/uploads
```

### Rebuild after code changes

```bash
make restart
```

### Delete all data and start fresh

```bash
make down
sudo rm -rf /home/pi/inventory-ai-data/postgresql/*
make up
```

### Tunnel not working

```bash
cloudflared tunnel list
cloudflared tunnel info inventory-ai
# Check tunnel logs:
journalctl -u cloudflared -f
```

---

## 8. Migration Checklist

- [ ] `git clone` on Pi
- [ ] `.env` created with secrets
- [ ] Data directories created on host
- [ ] `make up` starts without errors
- [ ] App accessible at `http://<pi-ip>:3000`
- [ ] Cloudflare Tunnel installed and running
- [ ] `https://inventory.signpega.com` loads
- [ ] First-run setup creates password + recovery key
- [ ] Can add an item with barcode
- [ ] Can search (local + AI)
- [ ] Can upload photos
- [ ] Backup service running
