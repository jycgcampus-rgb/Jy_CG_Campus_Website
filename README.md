# Jesus Youth Campus Ministry Chhattisgarh: website

This is a static website with a built-in admin dashboard. It has no server, database or build step. Netlify hosts it for free, and you edit everything from `/admin`.

```
jy-site/
├── index.html              ← the page
├── css/styles.css          ← all design and animation
├── content/*.json          ← all text, teams, programmes, links (edited from /admin)
├── admin/                  ← the admin dashboard (index.html + config.yml)
├── netlify.toml            ← Netlify settings
├── js/main.js              ← behaviour: rendering, motion, music player
└── assets/
    ├── img/jy-logo-white.png
    ├── img/abhi-nahi-toh-kab-white.png
    ├── img/team/<team>/<name>.jpg   ← one photo per person
    └── audio/abhi-nahi-toh-kab.mp3   ← background anthem (128 kbps)
```

## 1. The admin dashboard (yoursite/admin)

After the setup below, you manage the site from **`https://your-site.netlify.app/admin`**:

- **Programmes & registration:** add, edit, reorder or delete programmes. Each has a date picker, venue, campus colour, description, Google Form link and last date to register.
- **Campus updates:** post news.
- **Links & contact:** add your email, phone, Instagram, WhatsApp, YouTube and links.
- **Teams:** edit names and roles, upload photos, add members, or add a new campus team.

Press **Publish** and the live site updates in about a minute. Visitors never sign in. Only people with write access to your GitHub repository can open the dashboard, so as long as you don't add collaborators, only you have access.

The dashboard saves into the files in `content/`:
`programmes.json`, `updates.json`, `links.json`, `teams.json`, and `site.json` (the name and slogan).

## 2. One-time setup on Netlify (about 30 minutes)

You need two free accounts: **GitHub** (stores the site files) and **Netlify** (puts the site online).

**Step 1: Put the files on GitHub**
1. Create an account at https://github.com, then click **New repository**.
2. Name it `jy-campus-site`, set it to **Public** or **Private** (either works), and click **Create repository**.
3. On the new repository page, click **uploading an existing file**. Unzip the project and drag in **everything inside the `jy-site` folder**, not the folder itself, so that `index.html` sits at the top level. Click **Commit changes**.

**Step 2: Connect your username in the admin settings**
1. In the repository, open `admin/config.yml` and click the ✏️ pencil icon.
2. Change `repo: jycgcampus-rgb/Jy_CG_Campus_Website` to your real username, for example `repo: johnjsingh/jy-campus-site`.
3. Click **Commit changes**.

**Step 3: Create the site on Netlify**
1. Sign up at https://app.netlify.com using **Sign up with GitHub**.
2. Click **Add new site → Import an existing project → GitHub**, then choose `jy-campus-site`.
3. Leave the build command **empty**, set the publish directory to `.`, and click **Deploy**.
4. Your site goes live at an address like `random-name-123.netlify.app`. To change it, go to **Site configuration → Change site name**, for example `jycampuscg`.

**Step 4: Let the dashboard log in with GitHub**
1. On GitHub, go to your profile picture → **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Fill it in:
   - **Application name:** `JY Campus Admin`
   - **Homepage URL:** your Netlify address, for example `https://jycampuscg.netlify.app`
   - **Authorization callback URL:** `https://api.netlify.com/auth/done`
3. Click **Register application**. Copy the **Client ID**, then click **Generate a new client secret** and copy the secret.
4. On Netlify, open your site → **Site configuration → Access & security → OAuth**. Under **Authentication providers**, click **Install provider**, choose **GitHub**, paste the Client ID and secret, and click **Install**.

**Step 5: Log in**
Go to `https://your-site.netlify.app/admin`, click **Login with GitHub** and approve. The dashboard opens.

Netlify's menu names change from time to time. If a button has moved, search Netlify's help for "OAuth provider GitHub".

**Optional: your own domain.** Buy a domain such as `jycampuscg.in`, then go to Netlify → **Domain management → Add a domain** and follow the DNS steps.

## 3. Run it on your computer (optional)

The site loads its content files, so double-clicking `index.html` won't work. Use a small local server instead:
```bash
cd jy-site
python3 -m http.server 8000      # then open http://localhost:8000
```
(or `npx serve .`)

### Replacing logos and music
- **Logos:** replace `assets/img/jy-logo-white.png` and `assets/img/abhi-nahi-toh-kab-white.png` with new files of the same name. Use white artwork on a transparent background. The shine follows the slogan image automatically.
- **Music:** replace `assets/audio/abhi-nahi-toh-kab.mp3`, keeping it under about 3 MB. To compress a file, run `ffmpeg -i in.mp3 -b:a 128k abhi-nahi-toh-kab.mp3`.
- On GitHub, you replace a file by opening its folder → **Add file → Upload files**, using the same file name. Netlify then updates the site by itself.
- **Click sounds** are made by the browser, so there is no click sound file. They play only after a visitor turns the music on.

## 4. Accessibility and motion

- The site works fully with a keyboard. A "Skip to content" link appears first, and the team tabs respond to the ← → arrow keys.
- Visitors whose device has "Reduce motion" turned on get a calm version with no parallax, sliding text or spinning layers.
- Music never starts by itself. The player has play/pause, mute, volume, and ✕ to switch sound off completely.

## 5. Content still missing (shown as placeholders on the site)

| Item | Where to fix |
|---|---|
| Contact email, phone, Instagram, WhatsApp, YouTube | Dashboard → Links & contact |
| Names of the 2 Bilaspur members whose names were cut off on the poster | Dashboard → Teams → Bilaspur |
| AIIMS Raipur team term (the poster showed no years) | Dashboard → Teams → AIIMS Raipur |
| Roles for members without one (shown as plain members) | Dashboard → Teams |
| Programmes, registration Google Form links and campus updates | Dashboard → Programmes / Campus updates |
| Real event photos, and any official Jesus Youth artwork of Jesus | add to `assets/img/` (upload through Dashboard → Teams, or into `assets/img/`) |

Photos were cropped from the team posters, so they're about 360 px. Sharper originals will look better on large screens.
