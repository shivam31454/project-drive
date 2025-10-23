# Project: Project Drive (file upload / user-drive)

Short description
- A small Express.js app where users can register/login and upload files. Uploaded files are stored per-user on disk and metadata is saved in MongoDB. Authentication uses a JWT stored as an httpOnly cookie.

Prerequisites
- Node.js (v16+ recommended)
- npm
- MongoDB running locally or a hosted URI
- PowerShell / Command Prompt on Windows

Quick setup (from project root)
1. Open PowerShell and go to project folder:
   ```powershell
   cd "C:\Users\Thakur Sahab\OneDrive\Desktop\backend\drive"
   ```
2. Install dependencies:
   ```powershell
   npm install
   npm install mongoose multer jsonwebtoken cookie-parser bcrypt express-validator dotenv ejs
   ```
   (If you already installed some, the first `npm install` will use package.json.)

3. Create a `.env` file (already present in your repo) and update values:
   ```
   MONGO_URI=mongodb://0.0.0.0/project-drive
   JWT_SECRET=your-strong-secret
   ```

4. Start MongoDB if it's not running:
   - If installed as a Windows service:
     ```powershell
     net start MongoDB
     ```
   - Or run `mongod` with your dbpath.

5. Start the server:
   ```powershell
   node app.js
   # or when using nodemon:
   npx nodemon app.js
   ```

Open in browser:
- http://localhost:3000/home  (after login / register you are redirected here)

Project structure (key files)
- app.js — main Express app (middleware, route mounting, static for /uploads)
- .env — environment variables (MONGO_URI, JWT_SECRET)
- config/db.js — mongoose connection
- routes/
  - user.routes.js — register/login routes (sets JWT cookie)
  - file.routes.js — upload/list/download file endpoints (uses multer + auth)
  - index.routes.js — simple home route
- models/
  - user.model.js — User mongoose schema
  - file.model.js — File metadata schema (owner reference)
- middleware/auth.js — verifies JWT cookie and sets `req.user`
- views/ — EJS templates (register.ejs, login.ejs, home.ejs, index.ejs)
- uploads/ — where user files are stored (created automatically). Structure: uploads/<userId>/<filename>

How authentication works
- When a user registers or logs in, server creates a JWT and sets it in an httpOnly cookie named `token`.
- The auth middleware reads `req.cookies.token`, verifies the JWT, and exposes `req.user` with payload `{ userId, username, ... }`.
- Protected routes (file upload/list/download) require this cookie. If missing/invalid, the middleware redirects to `/user/login`.

Routes (API & usage)

1) Register (HTML form or HTTP)
- URL: POST /user/register
- Request body (form-url-encoded or application/json):
  - email
  - username
  - password
- Response: redirects to `/home` and sets cookie `token` on success.
- curl example:
  ```bash
  curl -i -X POST http://localhost:3000/user/register \
    -d "email=test@example.com&username=testuser&password=secret"
    -c cookies.txt
  ```
  `-c cookies.txt` saves the cookie for subsequent requests.

2) Login
- URL: POST /user/login
- Request body:
  - username
  - password
- Response: redirects to `/home` and sets cookie `token`.
- curl:
  ```bash
  curl -i -X POST http://localhost:3000/user/login \
    -d "username=testuser&password=secret" \
    -c cookies.txt
  ```

3) Upload file (protected)
- URL: POST /upload-file
- Form: multipart/form-data, field name: `file`
- Must be authenticated (cookie `token`).
- Example using curl (after login and cookies saved):
  ```bash
  curl -b cookies.txt -F "file=@C:\path\to\localfile.jpg" http://localhost:3000/upload-file -L
  ```
- On success the server redirects back to `/home` (or `/home?uploaded=1` if configured). Server logs contain `req.file` and DB metadata save logs.

4) List current user's files (JSON)
- URL: GET /files
- Auth required
- Returns JSON array of file metadata saved in MongoDB:
  - _id, originalName, filename, mimetype, size, owner, createdAt
- curl:
  ```bash
  curl -b cookies.txt http://localhost:3000/files
  ```

5) Download file (owner-only)
- URL: GET /files/:id/download
- Auth required; only the owner can download
- Example (after listing to obtain :id):
  ```bash
  curl -b cookies.txt -O -J http://localhost:3000/files/<fileId>/download
  ```
  - `-O -J` causes curl to use server suggested filename.

6) Static direct access (optional)
- Files are also served statically under:
  ```
  /uploads/<userId>/<filename>
  ```
- Example:
  - http://localhost:3000/uploads/64f9.../169...-image.png
- Note: static URL does not enforce auth by default. Prefer using `/files/:id/download` for auth checks.

Where uploaded files are stored
- Disk: project_root/uploads/<userId>/
- DB: file metadata saved in the `files` collection (model: File)
- If you don't see a file:
  - Check server logs for `req.file` output.
  - Verify the `uploads` folder exists and contains a directory named as your userId.
  - Confirm form `enctype="multipart/form-data"` and field `name="file"`.

Troubleshooting (common issues)
- Error: Cannot find module 'multer' (or other modules)
  - Run `npm install` or `npm install multer` etc.
- MongoDB connection error
  - Ensure MongoDB is running and MONGO_URI in .env is correct.
  - For local dev use `mongodb://127.0.0.1:27017/project-drive` or `mongodb://0.0.0.0/project-drive` if configured.
- Upload doesn't save or `req.file` is undefined
  - Ensure the upload route is hit (check server logs).
  - Ensure the upload form has `enctype="multipart/form-data"` and uses `name="file"`.
  - Ensure the user is logged-in (auth middleware blocks and redirects to /user/login).
- EADDRINUSE:3000
  - Port 3000 in use. Free it or change port in app.js.
- Token/cookie issues
  - Ensure cookie-parser middleware is used and added before routes:
    ```js
    app.use(cookieParser());
    ```
  - Check cookie is present in browser devtools -> Application -> Cookies.

Security notes / production hints
- Change JWT_SECRET to a strong random value; do not commit .env to git.
- Use HTTPS in production and set secure cookie flag:
  ```js
  res.cookie('token', token, { httpOnly: true, secure: true, sameSite: 'lax' });
  ```
- Validate file types and limit file sizes in multer configuration.
- Consider server-side authorization checks for static file routes (or do not serve uploads statically).
- Sanitize filenames and user input.

Development tips
- To inspect database documents use MongoDB Compass or mongo shell.
- To view uploaded files on disk:
  ```powershell
  dir .\uploads -Recurse
  ```
- Add UI to list files by making an EJS view that queries `GET /files` and renders download links to `/files/:id/download`.

Next steps I can implement (if you want)
- Render a files dashboard (EJS) listing files with download buttons.
- Add file delete route and UI.
- Add pagination / file preview for images.
- Harden file type checks and virus-scanning.

If you want, I will:
- Create a visual files dashboard (home.ejs update) that shows uploaded files for the logged-in user and adds download buttons.
- Fix minor issues in current EJS views (missing form wrappers) so upload from UI works end-to-end.
