# Raymond MJ — Portfolio

A dark, cinematic developer portfolio with a scroll-driven 3D camera journey (React + Three.js + Tailwind).

## Run it locally

```bash
npm install
npm run dev
```

## Deploy for free (recommended: Vercel)

1. Create a new GitHub repo (e.g. `portfolio`) at github.com/randommaxxxx and push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git branch -M main
   git remote add origin https://github.com/randommaxxxx/portfolio.git
   git push -u origin main
   ```
2. Go to https://vercel.com and sign up/log in with your GitHub account (free).
3. Click "Add New Project", select your `portfolio` repo, and click "Deploy". Vercel auto-detects Vite — no config needed.
4. In a minute you'll get a free live URL like `portfolio-randommaxxxx.vercel.app`, viewable on any phone or computer.
5. (Optional) In the Vercel project settings you can rename the subdomain, e.g. `raymond-mj.vercel.app`.

## Alternative: Netlify

Same flow — sign up at https://netlify.com with GitHub, "Add new site" → "Import an existing project", pick the repo, deploy. Build command: `npm run build`, publish directory: `dist`.
