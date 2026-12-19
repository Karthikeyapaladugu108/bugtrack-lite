# Start here — candidate setup on Windows

## 1. Get the app running

Extract the ZIP and open the **bugtrack-lite** folder in VS Code. Open the VS Code terminal and check:

```powershell
node -v
npm -v
git --version
```

Install Node.js 22 LTS (or another supported Node version) and Git if missing. Open a new terminal afterward.

```powershell
npm ci
Copy-Item server/.env.example server/.env
```

Set up MongoDB using either the local Community Server (the default environment URI) or your own Atlas database. A local database is the fastest option if MongoDB is already installed. In Atlas, create a database user, authorize your IP and paste the connection URI containing the database name into server/.env. Never share your URI with credentials.

```powershell
npm run dev
```

Open http://localhost:5173. If the API fails at startup, read the exact terminal error and check server/.env and whether your MongoDB instance is running or reachable.

In a **second terminal** at the project root (optional):

```powershell
npm run seed
```

Refresh the app, then verify create/edit/resolve/delete and database persistence. Run all checks:

```powershell
npm test
npm run test:db
npm run build
```

## 2. Complete the required Code0 development activities

Install the extension from the assessment's link in VS Code. Read CODE0-EXPERIENCE.md; pick 3–5 tasks, actually perform them, write down the exact prompt, proposed change, own verification and result. Revise the README to describe the completed activities (do not claim suggestions as work done). Understand every modified line.

## 3. Publish

After your local verification, create a new **public** empty GitHub repository named `bugtrack-lite`. Do not add a remote README if you already have the local one.

From the project folder:

```powershell
git init
git add .
git status
git commit -m "Build MERN bug tracking application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/bugtrack-lite.git
git push -u origin main
```

GitHub may prompt you to authenticate. Check `git status` before committing to ensure no local `.env` or credentials are staged. If you already initialized Git or created a remote repository, inspect `git remote -v` before adding a remote.

Verify that the public GitHub URL opens and that it contains source, lockfile, screenshots, tests and the truthful completed Code0 activity log. The optional GitHub Actions workflow runs the build, API tests and temporary MongoDB test after push; inspect the actual results.

## 4. Submit

Share the verified public repository URL and a demo recording link if you made one. Explain the application in your own words. Do not send a local file path or an unverified placeholder URL. Check your actual deadline (72 hours from receipt).
