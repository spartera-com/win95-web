# 🪟 Windoors 95

> A faithful Windows 95 GUI simulation built entirely in React — no emulation, no disk images, no Microsoft IP. Runs in any browser, deploys to Cloud Run in minutes.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-20+-green)
![React](https://img.shields.io/badge/react-18-61DAFB)

**Live demo:** https://windows95.spartera.com *(once deployed)*

---

## ✨ Features

| Feature | Details |
|---|---|
| **Boot sequence** | POST screen → animated loading bar → startup sound |
| **Desktop** | Teal background, icon grid, double-click to open |
| **Window system** | Draggable, minimize/maximize/close, z-ordering, cascading |
| **Taskbar** | Start menu, running-app buttons, live system clock |
| **Notepad** | Full text editor with localStorage persistence, Ctrl+S save |
| **Paint** | Canvas drawing — pencil, brush, fill, shapes, 32-color palette |
| **Minesweeper** | Three difficulty levels, timer, right-click flagging |
| **Calculator** | Full arithmetic + memory functions |
| **MS-DOS Prompt** | Fake terminal: `dir`, `cd`, `ver`, `mem`, `echo`, `help`, history |
| **My Computer** | Browse fake drive/folder tree |
| **Recycle Bin** | Empty bin dialog |
| **About** | System info with live JS heap reading |
| **Sounds** | Synthesized startup chord & UI sounds via Web Audio API — no audio files |

**Bundle size:** ~45 KB JS · **RAM:** ~20 MB browser · **No external fonts or assets**

---

## 🚀 Quick Start (Local)

```bash
git clone https://github.com/your-org/win95-web.git
cd win95-web
npm install
npm run dev
# → http://localhost:3000
```

**Requirements:** Node 18+

---

## 🐳 Docker (Local)

```bash
docker build -t win95-web .
docker run -p 8080:8080 win95-web
# → http://localhost:8080
```

---

## ☁️ Deploy to GCP Cloud Run

### One-time GCP setup

```bash
# 1. Set your project
export PROJECT_ID=your-gcp-project-id
gcloud config set project $PROJECT_ID

# 2. Enable required APIs
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com

# 3. Create Artifact Registry repo
gcloud artifacts repositories create win95-web \
  --repository-format=docker \
  --location=us-central1 \
  --description="Windoors 95 web app"

# 4. Create a service account for GitHub Actions
gcloud iam service-accounts create github-actions-sa \
  --display-name="GitHub Actions — win95-web"

# 5. Grant permissions
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/run.admin"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/artifactregistry.writer"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"

# 6. Create and download a JSON key
gcloud iam service-accounts keys create sa-key.json \
  --iam-account=github-actions-sa@$PROJECT_ID.iam.gserviceaccount.com
```

### GitHub Secrets

Add these secrets to your GitHub repo (`Settings → Secrets → Actions`):

| Secret | Value |
|---|---|
| `GCP_PROJECT_ID` | Your GCP project ID |
| `GCP_SA_KEY` | Contents of `sa-key.json` (the whole JSON) |

> ⚠️ Delete `sa-key.json` from your local machine after adding to GitHub.

### Deploy

Push to `main` — GitHub Actions handles the rest:

```bash
git push origin main
```

The workflow will:
1. Run `npm run build` as a CI check
2. Build and push the Docker image to Artifact Registry
3. Deploy to Cloud Run (`--allow-unauthenticated`, port 8080)
4. Print the deployed URL

---

## 🌐 Custom Domain (windows95.spartera.com)

```bash
# 1. Map your domain in Cloud Run
gcloud run domain-mappings create \
  --service=win95-web \
  --domain=windows95.spartera.com \
  --region=us-central1

# 2. Note the DNS records printed, then add them to your DNS provider:
#    Type: CNAME
#    Name: windows95
#    Value: ghs.googlehosted.com.
#
#    (or the A/AAAA records printed — depends on domain registrar support)

# 3. SSL is provisioned automatically by Cloud Run (Let's Encrypt)
```

Propagation typically takes 5–30 minutes.

---

## 🧩 Adding a New App

1. Create `src/apps/MyApp.jsx` — export a default React component
2. Register it in `src/apps/registry.jsx`:

```js
myapp: {
  id:        'myapp',
  title:     'My App',
  icon:      '🆕',
  w:         400,
  h:         300,
  component: MyApp,
  multi:     true,   // allow multiple instances?
},
```

3. Optionally add a desktop icon in `src/components/Desktop.jsx`:

```js
{ appId: 'myapp', emoji: '🆕', label: 'My App' },
```

That's it — no other wiring needed.

---

## 📁 Project Structure

```
win95-web/
├── .github/workflows/deploy.yml   # CI/CD pipeline
├── public/
│   └── favicon.svg                # Windoors logo
├── src/
│   ├── App.jsx                    # Root — boot → desktop
│   ├── main.jsx                   # React entry point
│   ├── apps/
│   │   ├── registry.jsx           # App definitions (add new apps here)
│   │   ├── About.jsx
│   │   ├── Calculator.jsx
│   │   ├── DosPrompt.jsx
│   │   ├── Minesweeper.jsx
│   │   ├── MyComputer.jsx
│   │   ├── Notepad.jsx
│   │   ├── Paint.jsx
│   │   └── RecycleBin.jsx
│   ├── components/
│   │   ├── BootScreen.jsx         # POST + loading bar sequence
│   │   ├── Desktop.jsx            # Teal desktop + icon grid
│   │   ├── DesktopIcon.jsx
│   │   ├── Taskbar.jsx
│   │   ├── StartMenu.jsx
│   │   ├── Window.jsx             # Draggable window chrome
│   │   ├── WindoorsLogo.jsx       # Original SVG logo
│   │   └── ui/Button.jsx          # Win95-style button
│   ├── context/
│   │   └── WindowContext.jsx      # Window state management
│   └── utils/
│       ├── sounds.js              # Web Audio API synthesized sounds
│       └── theme.js               # Colors, fonts, 3D border helpers
├── Dockerfile                     # Multi-stage build → nginx on :8080
├── nginx.conf                     # SPA routing + gzip + cache headers
├── vite.config.js
└── package.json
```

---

## 🏗️ Architecture Notes

**No emulation.** This is a pure GUI simulation — every pixel is React + CSS. There are no x86 instructions, no disk images, no BIOS. Windows 95 is the *aesthetic*, not the runtime.

**Window system** uses a `useReducer` context (`WindowContext`) to manage all open windows. Each window gets a monotonically increasing z-index on focus. Apps are looked up from the registry by `appId` and rendered fresh — stateful apps (Notepad, Minesweeper) manage their own state internally.

**Sounds** are synthesized at runtime using the Web Audio API oscillator chain — no `.wav` or `.mp3` files anywhere in the repo.

**3D borders** — the classic Win95 raised/sunken look — are achieved with a 4-value `border-color` shorthand:
```css
/* Raised */  border-color: #fff #808080 #808080 #fff;
/* Sunken */  border-color: #808080 #fff #fff #808080;
```

---

## 📜 License

MIT — do whatever you want with it.

Not affiliated with or endorsed by Microsoft Corporation.  
"Windows" and "Windows 95" are trademarks of Microsoft Corporation.
