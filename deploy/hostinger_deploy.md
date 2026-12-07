# Hostinger VPS Production Deployment Runbook

## Target Infrastructure
- **Server:** Hostinger KVM 2 or KVM 4 VPS (Ubuntu 24.04 LTS)
- **Domain:** `crm.nastroblu.in` (Dashboard & POS)
- **API Domain:** `api.crm.nastroblu.in` (REST API & Webhooks)

---

## Step 1: DNS Configuration on Hostinger DNS Manager
In your Hostinger hPanel DNS zone for `nastroblu.in`, add the following `A` records:
* `crm.nastroblu.in` -> Points to VPS IPv4 Address
* `api.crm.nastroblu.in` -> Points to VPS IPv4 Address

---

## Step 2: VPS Initial Setup via SSH
SSH into your Hostinger VPS:
```bash
ssh root@<YOUR_HOSTINGER_VPS_IP>
```

Update system packages and install Docker:
```bash
apt-get update && apt-get upgrade -y
apt-get install -y curl git ufw sqlite3 certbot

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
apt-get install -y docker-compose-plugin
```

Configure Firewall:
```bash
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

---

## Step 3: SSL Certificate Generation
Generate certificates using Certbot:
```bash
certbot certonly --standalone -d crm.nastroblu.in -d api.crm.nastroblu.in
```

---

## Step 4: Clone & Launch Nastro Blu CRM
```bash
mkdir -p /opt/nastroblu
cd /opt/nastroblu
git clone <YOUR_GIT_REPO_URL> crm
cd crm

# Seed initial database
docker compose -f deploy/docker-compose.yml run --rm crm-backend node backend/src/db/seed.js

# Start services
docker compose -f deploy/docker-compose.yml up -d
```

Verify services:
```bash
docker compose -f deploy/docker-compose.yml ps
docker compose -f deploy/docker-compose.yml logs -f crm-backend
```

---

## Step 5: Automated Daily Backups
Copy the backup script:
```bash
cp deploy/backup.sh /etc/cron.daily/nastroblu-crm-backup
chmod +x /etc/cron.daily/nastroblu-crm-backup
```
