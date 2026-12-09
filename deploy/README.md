# Running 25 on your own server

25 runs as a small Node.js server behind Nginx. GitHub builds it and copies it to
your VPS on every push to `main`. The database, sign-in and files stay on Supabase.

## One-time setup (about 15 minutes)

### 1. Buy the VPS
Any host with **Ubuntu 24.04 or 26.04** (Contabo, Bluehost, …). Note the server's **IP address**,
**root password** and **SSH port** from the welcome email or the host's control panel.
On Bluehost: choose the plain Ubuntu image (no cPanel), and find SSH details under
**VPS → Server Information**.

### 2. (Recommended) Point a domain at it
At your domain registrar, add an **A record** for `@` (and one for `www`) with the server's IP.
Without a domain the app still works on `http://<IP>`, but phones may block the camera and
"Add to Home Screen" without HTTPS.

### 3. Run the setup script on the server
From a terminal on your computer (Mac: Terminal app; Windows: PowerShell):

```bash
ssh root@YOUR_SERVER_IP
```
(If your host uses a different SSH port: `ssh -p PORT root@YOUR_SERVER_IP`.)

Then, on the server:

```bash
curl -fsSL https://raw.githubusercontent.com/mehta2499-code/twenty-five-tribe/main/deploy/setup-server.sh -o setup-server.sh
```

```bash
bash setup-server.sh yourdomain.com
```

(Leave off `yourdomain.com` if you don't have one yet.) At the end it prints three values.

### 4. Add the three secrets to GitHub
Repo → **Settings → Secrets and variables → Actions → New repository secret**:

| Name | Value |
|---|---|
| `VPS_HOST` | the server IP it printed |
| `VPS_USER` | `deploy` |
| `VPS_SSH_KEY` | the whole key it printed, including the `BEGIN` and `END` lines |
| `VPS_PORT` | only if SSH isn't on port 22 |

### 5. Deploy
Repo → **Actions → Deploy to VPS → Run workflow**. After this, every push to `main` deploys itself.

### 6. Tell Supabase about the new address
Supabase → **Authentication → URL Configuration**:
- **Site URL**: `https://yourdomain.com`
- **Redirect URLs**: add `https://yourdomain.com/**`

Without this, sign-in links from the email open the old address.

### 7. Push notifications for the iPhone and Android apps
The server sends these straight to Apple and Google. Nothing else is in between.
Each part is optional: without its keys, that platform just gets no pushes.

**iPhone** (needs the Apple Developer account):
1. developer.apple.com → Certificates, IDs & Profiles → **Keys** → **+**. Tick
   **Apple Push Notifications service (APNs)** and download the `.p8` file. Note
   its **Key ID**, and your **Team ID** (shown at the top right).
2. Copy the key to the server: `scp AuthKey_XXXX.p8 root@IP:/etc/twentyfive/apns.p8`
3. Add to `/etc/twentyfive/app.env`:
   ```
   APNS_KEY_ID=XXXXXXXXXX
   APNS_TEAM_ID=YYYYYYYYYY
   ```

**Android** (free):
1. console.firebase.google.com → **Add project** (Analytics not needed).
2. **Add app → Android**, package `app.twentyfive.social`. Download
   `google-services.json` and put it in `native/` before building the app.
3. Project settings → **Service accounts** → **Generate new private key**.
   Copy that file to the server: `scp key.json root@IP:/etc/twentyfive/firebase.json`

Then deploy again (it sets the file permissions and restarts the app).
Never commit the `.p8` or the service-account file.

## Day to day
- **Deploys:** automatic on push to `main`. Each deploy keeps the last 5 versions on the server.
- **Is it running?** `ssh root@IP` then `systemctl status twentyfive`
- **Logs:** `journalctl -u twentyfive -n 100`
- **Roll back:** `ls /var/www/twentyfive/releases`, then
  `ln -sfn /var/www/twentyfive/releases/<older> /var/www/twentyfive/current && systemctl restart twentyfive`

## Building locally
```bash
bun install
```
```bash
bun run build:node && bun run start
```
The app listens on port 3000 (`PORT` and `HOST` environment variables change that).

## HTTPS with a free DuckDNS address

1. On duckdns.org, create a subdomain (e.g. `the25`) and set its IP to the server's IP.
2. On the server:

   ```bash
   curl -fsSL https://raw.githubusercontent.com/mehta2499-code/twenty-five-tribe/main/deploy/enable-https.sh -o enable-https.sh
   sudo bash enable-https.sh the25.duckdns.org
   ```

3. In Supabase → Authentication → URL Configuration, set the Site URL to
   `https://the25.duckdns.org` and add `https://the25.duckdns.org/**` to Redirect URLs.

The certificate renews itself. Old `http://<ip>` links redirect to the new address.
