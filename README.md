 <p align="center">
  <img src="./assets/openbox_banner.png" alt="Openbox Banner" width="100%" />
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

---

<h2 align="center">🌐 Openbox Preview</h2>

<p align="center">
  <img src="./assets/landing-image.png" alt="Openbox Landing Page Preview" width="100%" />
</p>

<p align="center">
  <a href="https://openboxio.vercel.app/">Visit Openbox</a>
</p>

---

> **Project Status:** Core storage, account settings, and support request features are implemented. Paid billing and connected-app integrations are not configured.

## 📖 About

**Openbox** is a full-stack, open-source cloud storage platform built using the **PERN stack** (PostgreSQL, Express, React, Node.js).

Powered by **NeonDB**, a serverless PostgreSQL platform, Openbox provides users with a simple and intuitive way to securely store, manage, organize, and share their files through a modern web interface.

The goal is to make cloud storage accessible, straightforward, and developer-friendly.

## 💾 Storage

Openbox currently provides **1 GB of free storage per user** during the initial years of the project.

Storage limits and plans may evolve in the future as the platform grows.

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
- [ ] 💳 Paid plan checkout
- [ ] 🔌 Connected-app integrations

**File storage:** File contents are stored in Neon Object Storage when configured. PostgreSQL stores file metadata and ownership information. Local development can use the server's disk.

**Sharing:** Public share links grant download access to anyone who has the link. Share them carefully.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL (NeonDB) |
| Authentication | JWT |
| Object Storage | Neon Object Storage (S3-compatible) |
| Deployment | Vercel |

## 📂 Project Structure

```text
openbox/
├── assets/                  # Project banner and screenshots
│   ├── openbox_banner.png
│   └── openbox_landing.png
├── client/                  # React frontend (Vite)
├── server/                  # Express backend
└── README.md
```

## 🚀 Getting Started

Follow these instructions to run Openbox locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) v18 or higher
- npm or yarn
- A [NeonDB](https://neon.tech/) account and project

### 1. Clone the repository

```bash
git clone https://github.com/rohangosavi26/openbox.git

cd openbox
```

### 2. Install dependencies

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

### 3. Configure environment variables

From the repository root, copy the example environment files.

**Linux / macOS:**

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**Windows PowerShell:**

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Edit the environment files with your configuration.

**Backend: `server/.env`**

```env
PORT=3000

DATABASE_URL=postgresql://<user>:<password>@<host>/<dbname>?sslmode=require

JWT_SECRET=your_jwt_secret

ORIGINS=http://localhost:5173
```

Additional configuration variables are available in `server/.env.example`:

```env
MAX_STORAGE_PER_USER=
MAX_UPLOAD_BYTES=
FILE_STORAGE_DIR=
```

**Frontend: `client/.env`**

```env
VITE_API_URL=http://localhost:3000
```

This variable is optional when using the Vite development proxy.

The backend loads `server/.env.local` first, followed by `server/.env`. Variables already defined in the process environment take precedence.

### 4. Run the application

Open two terminals.

**Terminal 1 - Backend**

```bash
cd server
npm run dev
```

**Terminal 2 - Frontend**

```bash
cd client
npm run dev
```

### 5. Open Openbox

Visit:

```text
http://localhost:5173
```

You should now be able to access Openbox locally.

## 🗄️ Database and File Storage

Openbox uses **NeonDB**, a serverless PostgreSQL database.

### PostgreSQL

PostgreSQL handles:

- User accounts and authentication data
- File metadata and ownership
- Folder hierarchy
- Storage quotas
- User settings
- Support requests

Copy your database connection string from the Neon dashboard into `DATABASE_URL`.

The placeholder connection string in `.env.example` is not a working database connection.

### Neon Object Storage

Openbox uses Neon Object Storage with S3-compatible APIs to store uploaded file contents.

When object storage is configured:

- Files are uploaded directly from the browser.
- The backend generates short-lived signed upload forms.
- The backend verifies uploaded objects.
- File metadata is recorded in PostgreSQL.

When object storage is not configured, local development uses:

```text
server/storage/
```

Vercel deployments require object storage and return a configuration error if it is unavailable.

**Storage configuration:**

| Variable | Purpose |
|---|---|
| `AWS_ACCESS_KEY_ID` | Object storage access key |
| `AWS_SECRET_ACCESS_KEY` | Object storage secret |
| `AWS_ENDPOINT_URL_S3` | S3-compatible endpoint |
| `AWS_REGION` | Storage region |
| `AWS_S3_BUCKET` | Storage bucket name |

`MAX_UPLOAD_BYTES` controls the maximum size of an individual upload, while `MAX_STORAGE_PER_USER` controls each user's storage quota.

Never expose storage credentials in frontend environment variables or commit them to GitHub.

## 🚀 Deployment on Vercel

Openbox contains two separate applications: the React frontend and the Express backend.

Both can be deployed using separate Vercel projects connected to the same GitHub repository.

### 1. Backend Deployment

Create a new Vercel project.

Configure:

| Setting | Value |
|---|---|
| Repository | `rohangosavi26/openbox` |
| Root Directory | `server` |
| Framework | Express |
 
Add the following environment variables:

```env
DATABASE_URL=your_neon_database_url

JWT_SECRET=your_strong_secret

ORIGINS=https://your-frontend-domain.vercel.app

AWS_ACCESS_KEY_ID=your_access_key

AWS_SECRET_ACCESS_KEY=your_secret_key

AWS_ENDPOINT_URL_S3=your_storage_endpoint

AWS_REGION=your_storage_region

AWS_S3_BUCKET=your_bucket_name
```

Use the appropriate values from your Neon dashboard.

### 2. Frontend Deployment

Create another Vercel project using the same repository.

Configure:

| Setting | Value |
|---|---|
| Repository | `rohangosavi26/openbox` |
| Root Directory | `client` |
| Framework | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Configure the API rewrite in `client/vercel.json` to point to your deployed backend URL.

Make sure the API rewrite takes precedence over the SPA fallback.

Leave `VITE_API_URL` unset when using this same-origin rewrite configuration.

### 3. Object Storage CORS

Configure your Neon Object Storage bucket's CORS settings to allow browser uploads and downloads from your production frontend origin.

Allow the required methods, including:

- `POST` for uploads
- `GET` for downloads

Uploads use short-lived signed forms generated by the backend.

### 4. Final Deployment

After configuring the environment variables and deployment settings:

1. Deploy the backend.
2. Deploy the frontend.
3. Verify the frontend-to-backend API connection.
4. Test user registration and login.
5. Test file uploads, downloads, and sharing.

Redeploy after changing Vercel environment variables.

## 🔌 Core API

Authenticated endpoints use the login cookie.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Get current user |

### Drive and File Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/drive/folders?parentId=<uuid>` | Get folders |
| POST | `/api/drive/folders` | Create a folder |
| PATCH | `/api/drive/folders/:id` | Rename a folder |
| GET | `/api/drive/folders/:id/download` | Download a folder and its visible contents as ZIP |
| DELETE | `/api/drive/folders/:id` | Permanently delete a folder and all nested contents |
| GET | `/api/drive/files?folderId=<uuid>` | Get files |
| POST | `/api/drive/files/upload-session` | Create upload session |
| POST | `/api/drive/files/complete` | Complete object storage upload |
| POST | `/api/drive/files` | Upload a file locally |
| GET | `/api/drive/files/:id/download` | Download a file |
| PATCH | `/api/drive/files/:id` | Rename a file |
| DELETE | `/api/drive/files/:id` | Move file to trash |
| GET | `/api/drive/files/trash` | Get trashed files |
| POST | `/api/drive/files/:id/restore` | Restore a file |
| DELETE | `/api/drive/files/:id/permanent` | Permanently delete a file |
| POST | `/api/drive/files/:id/share` | Generate a public share link |
| DELETE | `/api/drive/files/:id/share` | Revoke a share link |
| GET | `/api/drive/search?q=<text>` | Search files and folders |

### Settings

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/settings` | Get user settings |
| PUT | `/api/settings/profile` | Update profile |
| PUT | `/api/settings/notifications` | Update notifications |
| POST | `/api/settings/password` | Change password |

### Support

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/support/requests` | Get support requests |
| POST | `/api/support/requests` | Create support request |
| GET | `/api/support/status` | Get support status |

### Public Sharing

| Method | Endpoint | Description |
|---|---|---|
| GET | `/s/:token` | Public share page |
| GET | `/api/shares/:token/download` | Download shared file |

## 📸 Screenshots

More screenshots showcasing the Openbox dashboard and file management interface will be added here.

## 🗺️ Roadmap

Openbox is under active development. Here are some areas for future improvements:

- [x] User authentication
- [x] File upload and download
- [x] Nested folder management
- [x] File previews
- [x] Storage quota management
- [x] Public file sharing
- [x] Trash and file recovery
- [x] User profile and notification settings
- [ ] Paid subscription plans
- [ ] Connected-app integrations
- [ ] Advanced file organization
- [ ] Additional security enhancements

## 🤝 Contributing

Contributions are welcome!

If you would like to contribute to Openbox, follow these steps:

1. Fork the repository.
2. Clone your fork.

   ```bash
   git clone https://github.com/YOUR_USERNAME/openbox.git
   ```

3. Create a feature branch from `main`.

   ```bash
   git checkout -b feature/your-feature
   ```

4. Make your changes and test them locally.
5. Commit your changes.

   ```bash
   git commit -m "Add your feature"
   ```

6. Push your branch.

   ```bash
   git push origin feature/your-feature
   ```

7. Open a Pull Request describing your changes.

### Contribution Guidelines

- Keep pull requests small and focused.
- Follow the existing project structure and coding conventions.
- Test your changes before submitting a pull request.
- Never commit `.env` files, credentials, or secrets.
- Use `.env.local` for local configuration overrides.
- Report bugs and suggest improvements through GitHub Issues.

## 📄 License

This project is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for details.

## 👥 Authors

**Rohan Gosavi**

- GitHub: [@rohangosavi26](https://github.com/rohangosavi26)

---

<p align="center">
  Built with ❤️ using the PERN Stack.
</p>

<p align="center">
  <b>Openbox — Your files. Your space. Your control.</b>
</p>