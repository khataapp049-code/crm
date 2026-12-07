# Nastro Blu Retail CRM — Cloud Deployment Guide
**Platforms:** Render & Vercel  
**Application Stack:** Node.js (v22+), Built-in SQLite (`node:sqlite`), Express-compatible HTTP API, Tailored Vanilla JS/Tailwind Frontend.

---

## Architecture Overview

| Component | Technology | Role |
| :--- | :--- | :--- |
| **Backend API** | Node.js (v22+) HTTP Service | Serves CRM API endpoints, WhatsApp Webhooks, POS logic, and static dashboard assets. |
| **Database** | Native `node:sqlite` (`nastroblu_crm.db`) | Zero-dependency, ACID-compliant database with WAL mode enabled. |
| **Frontend** | Vanilla JS + Tailwind CSS | Shared Inbox, AI Agent, Campaigns, Contacts, POS, and Analytics. |

---

## Method 1: Deploying to Render (Recommended for Full-Stack)

Render is the best platform for this project because it runs a **continuous Node.js process** and supports **persistent disks** for your SQLite database, or managed PostgreSQL.

### Option A: 1-Click Blueprint Deploy (Using `render.yaml`)

1. **Push your code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "feat: complete nastro blu crm"
   git remote add origin https://github.com/YOUR_USERNAME/nastroblu-crm.git
   git branch -M main
   git push -u origin main
   ```
2. **Log into [Render.com](https://render.com/)**.
3. In the Render Dashboard, click **New +** > **Blueprint**.
4. Connect your GitHub repository.
5. Render will automatically detect the included `render.yaml` and configure:
   * **Service Name:** `nastroblu-crm`
   * **Runtime:** `Node` (Node.js 22.12.0)
   * **Start Command:** `node backend/src/server.js`
   * **Health Check Path:** `/api/v1/health`
6. Click **Apply**. Render will build and deploy your application.

---

### Option B: Manual Setup on Render Dashboard

1. In the Render Dashboard, click **New +** > **Web Service**.
2. Connect your GitHub repository.
3. Configure the settings:
   * **Name:** `nastroblu-crm`
   * **Region:** `Singapore` (Recommended for Indian traffic to https://nastroblu.in) or closest to your users.
   * **Branch:** `main`
   * **Root Directory:** leave blank (defaults to root).
   * **Runtime:** `Node`
   * **Build Command:** `npm install`
   * **Start Command:** `node backend/src/server.js`
   * **Instance Type:** `Free` (or `Starter` for persistent disks)
4. **Add Environment Variables:**
   * `NODE_VERSION` = `22`
   * `NODE_ENV` = `production`
   * `PORT` = `10000` (Render will map this to HTTPS port 443)
   * `JWT_SECRET` = *(Generate a secure random string)*
5. **(Optional for Starter Plan) Persistent Storage:**
   * Under the **Disks** tab, click **Add Disk**.
   * **Name:** `nastroblu-data`
   * **Mount Path:** `/var/data`
   * **Size:** `1 GB`
   * In Environment Variables, set `DB_PATH` = `/var/data/nastroblu_crm.db`.
6. Click **Create Web Service**. Once deployed, your CRM is live at `https://nastroblu-crm.onrender.com`!

---

## Method 2: Deploying to Vercel

Vercel is an edge serverless hosting platform. We have pre-configured `vercel.json` and `api/index.js` so the project works on Vercel out of the box.

### Important Note on Vercel & SQLite
Vercel functions run in an **ephemeral serverless environment** (read-only filesystem, with changes in `/tmp` wiped on cold starts). 
* The bundled pre-seeded database will serve requests immediately.
* If you require permanent database persistence on Vercel across cold starts, you can connect an external cloud database such as **Neon PostgreSQL**, **Supabase**, or **Turso (LibSQL)** using the `DATABASE_URL` environment variable.

### Step-by-Step Vercel Deployment

1. **Deploy using Vercel CLI:**
   ```bash
   # Install Vercel CLI globally (if not already installed)
   npm install -g vercel

   # Run deployment
   vercel
   ```
   * Set up and deploy: **Yes**
   * Which scope: **Select your account**
   * Link to existing project: **No**
   * Project name: `nastroblu-crm`
   * In which directory is your code located: `./`
   * Want to modify settings: **No** (Vercel reads `vercel.json` automatically)

2. **Or Deploy via Vercel Web Dashboard:**
   * Push your repository to GitHub.
   * Go to [vercel.com/new](https://vercel.com/new) and import the repository.
   * **Framework Preset:** Select **Other**.
   * **Root Directory:** `./`
   * Under **Environment Variables**, add:
     * `NODE_ENV` = `production`
     * `JWT_SECRET` = *(your secret key)*
   * Click **Deploy**.

---

## Method 3: Hybrid Architecture (Best Practice for High Traffic)

For maximum performance and zero data loss:
1. **Host the Backend on Render:** Deploy the Node.js API with a persistent disk (`https://api-nastroblu.onrender.com`).
2. **Host the Frontend on Vercel:** Deploy the `frontend/src` directory as a static site on Vercel's global CDN edge.
3. In `frontend/src/app.js`, set the API URL to your Render backend URL.

---

## Verification & Health Check

After deploying to either platform, verify the deployment:

1. **Health Check Endpoint:**
   ```bash
   curl -i https://YOUR_APP_URL/api/v1/health
   ```
   *Expected Response (200 OK):*
   ```json
   {
     "status": "healthy",
     "service": "Nastro Blu Retail CRM",
     "timestamp": "2026-11-28T13:30:00.000Z"
   }
   ```

2. **Open Dashboard:**
   * Visit `https://YOUR_APP_URL/` in your browser.
   * Default Admin Login credentials:
     * **Email:** `admin@nastroblu.in`
     * **Password:** `Admin@123` (or the credentials configured in your seed data).
