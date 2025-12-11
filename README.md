# project-drive

A simple, self-hosted file sharing web application built with Node.js, Express, EJS and MongoDB.

Key features
- User registration and login (JWT + cookies)
- Per-user file uploads (stored on disk under `uploads/{userId}/`)
- List and download files owned by the authenticated user
- Minimal, responsive UI using Tailwind CSS (via CDN)

Quick start (development)

1. Clone the repository

```powershell
git clone https://github.com/YOUR_USERNAME/project-drive.git
cd project-drive
```

2. Install dependencies

```powershell
npm install
```

3. Copy environment file

```powershell
copy .env.example .env
# edit .env and set MONGO_URI and JWT_SECRET
```

4. Run MongoDB (local or remote). Then start the app

```powershell
npm run dev
```

5. Open `http://localhost:3000`

Environment variables (see `.env.example`)
- `PORT` — port the app will listen on (default 3000)
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — secret used to sign JWT auth tokens
- `NODE_ENV` — set to `production` in production
- `BASE_URL` — (optional) used for absolute links in emails/deploys

Useful npm scripts
- `npm run dev` — start with `nodemon` (development)
- `npm start` — start production server (`node app.js`)

Project structure (important files)
- `app.js` — Express app bootstrap and middleware
- `routes/` — application routes (`file.routes.js`, `user.routes.js`, `index.routes.js`)
- `models/` — Mongoose models for users and files
- `views/` — EJS templates; `layout.ejs` is the master layout
- `uploads/` — (not committed) disk storage for uploaded files

How uploads work
- Files are stored on disk under `uploads/{userId}/` and referenced in MongoDB via the `File` model.
- Only the file owner can list or download their files (server-side checks enforced).

API endpoints (high-level)
- `POST /files/upload` — upload a file (authenticated)
- `GET /files` — list files for the authenticated user
- `GET /files/:id/download` — download a file (owner only)
- `POST /user/register` — create an account
- `POST /user/login` — login and receive cookie-based JWT

Deployment notes
- This is a serverful app (Express + MongoDB). Recommended hosts: Render, Railway, Heroku, or any VPS.
- Vercel can host serverless functions but requires refactoring to serverless handlers and externalizing file storage (S3, etc.).

Security
- JWT tokens are stored as `HttpOnly` cookies.
- Server enforces ownership checks when serving file downloads.

Contributing
- Open an issue or submit a PR with changes. Keep changes focused and test locally.

License
- MIT (add your preferred license file if required)

---

If you want, I can also add a short `CONTRIBUTING.md`, or generate a GitHub Actions workflow for CI.