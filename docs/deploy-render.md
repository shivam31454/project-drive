# Deploying to Render

This guide walks through deploying `project-drive` to Render (https://render.com).

Notes before you begin
- Render is a serverful host that can run Node.js web services and connect to external databases such as MongoDB Atlas.
- Uploaded files stored on the instance disk are ephemeral (they may be lost on new deploys or instance restarts). For production use, move file storage to S3 or another persistent object store.

Quick steps (GUI)

1. Sign up / sign in at https://dashboard.render.com and connect your Git provider (GitHub, GitLab, Bitbucket).
2. Click **New** → **Web Service**.
3. Select your repository `shivam31454/project-drive` and choose the `main` branch.
4. Configure service:
   - Name: `project-drive` (or any unique name)
   - Environment: `Node`
   - Region / Plan: choose based on your account
   - Build command: `npm install`
   - Start command: `npm start`
   - Branch: `main`
5. Before creating the service, set Environment Variables in the Render dashboard (Settings → Environment):
   - `MONGO_URI` — your MongoDB connection string (MongoDB Atlas recommended)
   - `JWT_SECRET` — a long random secret for JWT signing
   - `PORT` — leave default (Render provides it), or set to `3000` only for local-like behavior
   - `BASE_URL` — optional, the public URL (e.g., `https://project-drive.onrender.com`)
   - `UPLOAD_DIR` — optional, defaults to `uploads`
6. Create the service. Render will build and deploy your app automatically on push.

Environment variable automation (optional)

There are two common patterns to automate environment variable setup:

- Use Render's web dashboard to securely set secrets (recommended for one-off deployments).
- Use Render API to programmatically create/update environment variables (useful for CI automation). The helper script `scripts/render-set-env.ps1` in this repository is a template that reads an `.env` file and attempts to create env vars via Render's REST API. You must provide a Render API key and your Render service ID. Treat your Render API key as a secret.

Important: Render's instance disk is not a durable file store. If you need persistent uploads, integrate AWS S3, DigitalOcean Spaces, or similar — update the upload/storage logic in `routes/file.routes.js` to use the chosen storage provider.

Advanced: `render.yaml` manifest

This repo includes a `render.yaml` manifest that Render can use to preconfigure a service. The manifest below includes basic settings; you still need to set secure secrets via the Render dashboard or API.

Troubleshooting

- App crashes on startup: check `MONGO_URI` and `JWT_SECRET` are set and valid.
- Files disappear after deploy: switch to S3 or other persistent storage.

Security & production notes

- Keep `JWT_SECRET` secret and rotate it if leaked.
- Use a managed MongoDB (Atlas) with appropriate network access rules.
- Consider using HTTPS-only cookies and enabling stronger SameSite settings in production.

If you want, I can:
- Add a GitHub Action that runs tests and pushes to Render.
- Create a safe S3-backed upload implementation and update the app to support it.
- Help you run the `scripts/render-set-env.ps1` template (you must provide the Render API key and Service ID).
