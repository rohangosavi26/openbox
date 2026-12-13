<p align="center">
  <img src="./assets/openbox_banner.png" alt="Openbox Banner" width="80%" />
</p>

<h1 align="center">Openbox - Cloud Storage Platform</h1>

<p align="center">
  A modern, open-source cloud storage platform to upload, organize, and access your files from anywhere.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/PostgreSQL-NeonDB-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License" />
  <img src="https://img.shields.io/badge/storage-1GB%20free-blue" alt="Storage" />
  <img src="https://img.shields.io/badge/status-MVP-green" alt="Status" />
</p>

> **Project Status:** Core storage, account settings, and support request features are implemented. Paid billing and connected-app integrations are not configured.

---

## 📖 About

**Openbox** is a full-stack, open-source cloud storage platform built with the **PERN stack** (PostgreSQL, Express, React, Node.js) and hosted on **NeonDB**, a serverless Postgres database. It lets users securely store, manage, and share files through a clean web interface.

## 💾 Storage

Because Openbox is open source, every user gets **1 GB of free storage** during the initial years of the project. Storage plans may change in the future as the platform grows.

## ✨ Features

The current MVP includes:

- [x] 🔐 User registration, login, and logout
- [x] 📤 File upload and download (100 MB per upload by default)
- [x] 👁️ In-app previews for images, PDFs, text, audio, and video
- [x] 📁 Nested folders and folder navigation
- [x] 🔗 Public, revocable download links for files
- [x] 🗑️ Trash, restore, and permanent file deletion
- [x] 🔍 Search by file and folder name
- [x] 💾 Per-user storage quota (1 GB by default)
- [x] ⚙️ Profile, password, and notification settings
- [x] 🆘 Searchable help articles and saved support requests
- [x] 📱 Responsive dashboard and file management
- [ ] 💳 Paid plan checkout and connected-app integrations

File contents are stored in Neon Object Storage when configured; PostgreSQL stores file metadata and ownership. Local development can still use the server's disk. Share links grant download access to anyone who has the link, so share them carefully.

## 🛠️ Tech Stack

| Layer      | Technology                    |
| ---------- | ----------------------------- |
| Frontend   | React                         |
| Backend    | Node.js, Express.js           |
| Database   | PostgreSQL (NeonDB)           |
| Auth       | JWT                           |

## 📂 Project Structure

```
openbox/
├── assets/              # Banner and images
├── client/              # React frontend (Vite)
├── server/              # Express backend
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm or yarn
- A [NeonDB](https://neon.tech/) account and project

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/rohangosavi26/openbox.git
   cd openbox
   ```

2. **Install dependencies**

   ```bash
   # Backend
   cd server
   npm install

   # Frontend
   cd ../client
   npm install
   ```

3. **Set up environment variables**

   From the repository root, copy the example environment files:

   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

   On Windows PowerShell, use `Copy-Item server/.env.example server/.env` and `Copy-Item client/.env.example client/.env`.

   Then edit each `.env` file. The backend loads `server/.env.local` first, then `server/.env`, regardless of the directory used to start it. Variables already set in the process environment take precedence.

   **`server/.env`**

   ```env
   PORT=3000
   DATABASE_URL=postgresql://<user>:<password>@<host>/<dbname>?sslmode=require
   JWT_SECRET=your_jwt_secret
   ORIGINS=http://localhost:5173
   ```

   `MAX_STORAGE_PER_USER`, `MAX_UPLOAD_BYTES`, and `FILE_STORAGE_DIR` are also available in `server/.env.example`; adjust them as needed.

   **`client/.env`** (optional when using the Vite development proxy)

   ```env
   VITE_API_URL=http://localhost:3000
   ```

   The Vite development server proxies `/api` requests to `http://localhost:3000` by default. If you use a different backend origin, set `VITE_API_URL` to that origin and restart the client dev server.


4. **Run the app**

   ```bash
   # Start backend
   cd server
   npm run dev

   # Start frontend (in a new terminal)
   cd client
   npm run dev
   ```

5. Open `http://localhost:5173` in your browser.

## 🗄️ Database and file storage

Openbox uses **NeonDB** (serverless PostgreSQL). Copy your connection string from the Neon dashboard into `DATABASE_URL`; the placeholder in `server/.env.example` is not a working connection string. The backend validates this setting and stops with a clear error if it is missing or malformed.

PostgreSQL stores file metadata and ownership. Configure Neon Object Storage using the S3-compatible credentials from the Neon dashboard to store file contents. When these settings are absent, local development uses `server/storage/`; Vercel uploads require object storage and will return a clear configuration error otherwise. `MAX_UPLOAD_BYTES` limits each upload, while `MAX_STORAGE_PER_USER` controls each account's storage quota (defaults to 1 GiB).

## 🚀 Deploying on Vercel

This repository contains separate `client` and `server` applications. Create two Vercel projects from the same Git repository:

1. **Backend:** Set the Root Directory to `server` and let Vercel detect the Express app. Add `DATABASE_URL` (prefer Neon’s pooled connection string), a strong `JWT_SECRET`, and `ORIGINS` set to the exact production frontend origin, such as `https://your-app.vercel.app`. Add `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, and `NEON_STORAGE_BUCKET` using the values for your Neon Object Storage bucket.
2. **Frontend:** Set the Root Directory to `client`, use the Vite preset, and build with `npm run build` to `dist`. In `client/vercel.json`, replace the API rewrite destination with your deployed backend URL. Keep the API rewrite before the SPA fallback so React Router routes load directly.
3. Leave `VITE_API_URL` unset in the frontend project. The rewrite proxies `/api` through the frontend origin, which lets the browser use the session cookie without relying on cross-site cookies. Redeploy after changing Vercel environment variables.

The bucket must allow browser `POST` uploads and `GET` downloads from the frontend origin in its CORS settings. Uploads go directly from the browser to Neon Object Storage using short-lived signed forms; the backend verifies the uploaded object and records its metadata in PostgreSQL. Never add storage credentials to the frontend project or expose them in `VITE_*` variables.

## 🔌 Core API

Authenticated endpoints use the login cookie:

- `GET /api/drive/folders?parentId=<uuid>` and `POST /api/drive/folders`
- `GET /api/drive/files?folderId=<uuid>`
- `POST /api/drive/files/upload-session` and `POST /api/drive/files/complete` for direct object-storage uploads
- `POST /api/drive/files` (`multipart/form-data`, field `file`) for local development uploads
- `GET /api/drive/files/:id/download`
- `DELETE /api/drive/files/:id` (move to trash)
- `GET /api/drive/files/trash`, `POST /api/drive/files/:id/restore`
- `DELETE /api/drive/files/:id/permanent`
- `POST /api/drive/files/:id/share` and `DELETE /api/drive/files/:id/share`
- `GET /api/drive/search?q=<text>`
- `GET /api/settings`, `PUT /api/settings/profile`, `PUT /api/settings/notifications`, `POST /api/settings/password`
- `GET /api/support/requests`, `POST /api/support/requests`, `GET /api/support/status`

Public share pages use `/s/:token` and can download from `/api/shares/:token/download`.

## 📸 Screenshots

_Coming soon, screenshots will be added once the UI is ready._

## 🗺️ Roadmap

- [ ] Core MVP (auth, upload, download, folders)
- [ ] 1 GB storage quota per user (free during the initial years)
- [ ] File previews
- [ ] Shareable links with expiry
- [ ] Trash / recovery

## 🤝 Contributing

Contributions are welcome! Openbox is under active development, so please open an issue to discuss any big change before you start working on it.

1. Fork the repository
2. Clone your fork and create a feature branch from `main`
   (`git checkout -b feature/your-feature`)
3. Make your changes and test them locally
4. Commit your changes (`git commit -m "Add your feature"`)
5. Push to your branch (`git push origin feature/your-feature`)
6. Open a Pull Request describing what you changed and why

### Guidelines

- Keep pull requests small and focused on one change.
- Never commit `.env` files or secrets. Use `.env.local` for new variables.
- Report bugs or suggest features by opening an issue.

## 📄 License

This project is licensed under the [MIT License](LICENSE).

## 👥 Authors

- **Rohan Gosavi** - [@rohangosavi26](https://github.com/rohangosavi26)