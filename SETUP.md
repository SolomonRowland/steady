# Putting Steady online at steady.roveloper.com

About 10 minutes, all in a browser. Same setup as Ch-ching: GitHub Pages hosts the app, Cloudflare points the subdomain at it. No Supabase yet.

## 1. Create the repo

1. Open https://github.com/new
2. Owner **SolomonRowland**, repository name **steady**.
3. Pick **Public**. GitHub Pages is free for public repos. (Private works only on a paid GitHub plan.)
4. Tick **Add a README file**, then tap **Create repository**.
5. Tell Claude "steady repo is created". Claude pushes the app and opens a pull request.
6. Open the pull request and tap **Merge pull request**, then **Confirm merge**.

## 2. Turn on GitHub Pages

1. Open https://github.com/SolomonRowland/steady/settings/pages
2. Under **Build and deployment**, set Source to **Deploy from a branch**.
3. Pick branch **main** and folder **/ (root)**, then tap **Save**.
4. Under **Custom domain**, make sure it says `steady.roveloper.com` (the repo's CNAME file fills it in). If it's blank, type it and tap **Save**.

## 3. Point the subdomain at GitHub (Cloudflare)

1. Open https://dash.cloudflare.com and pick **roveloper.com**.
2. Go to **DNS > Records** and tap **Add record**.
3. Type **CNAME**, Name **steady**, Target **solomonrowland.github.io**.
4. Set Proxy status to **DNS only** (grey cloud) so GitHub can issue the HTTPS certificate. TTL Auto. Tap **Save**.

## 4. Turn on HTTPS

1. Go back to https://github.com/SolomonRowland/steady/settings/pages
2. Wait until it says **DNS check successful** (usually a few minutes, sometimes up to an hour).
3. Tick **Enforce HTTPS** once it's available. The certificate can take up to 15 minutes more.

The app is then live at **https://steady.roveloper.com**

## 5. Put it on your phone

1. Open https://steady.roveloper.com in **Safari**.
2. Tap **Share**, then **Add to Home Screen**. It gets the Steady ring icon.
3. Open it from the Home Screen, tap **Set up** and make it yours.

## Later

Accounts and sync (Supabase), reminders, and watch connections come next. Each gets its own short setup when we add it.
