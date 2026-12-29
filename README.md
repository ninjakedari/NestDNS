<div align="center">

<img src="docs/assets/banner.svg" alt="NestDNS: DNS at the Speed of Redis" width="100%">

**A full-stack dashboard and API for managing subdomain records, stored in PostgreSQL and cached in Redis.**

![Status](https://img.shields.io/badge/status-work%20in%20progress-f59e0b)
![Node.js](https://img.shields.io/badge/Node.js-22.18%2B-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-database-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-cache-DC382D?logo=redis&logoColor=white)

[Overview](#overview) •
[Demo](#demo) •
[Architecture](#architecture) •
[Getting started](#getting-started) •
[API](#api-reference) •
[Known issues](#known-issues)

</div>

---

## Overview

NestDNS lets a signed-in user map subdomains to targets. A record has a domain, a type (`A` or `CNAME`), a target and a TTL. Users sign in with Google, then create, list and delete their records from a dashboard. Each record is written to Redis for fast lookup and to PostgreSQL for permanent storage.

The project is aimed at short-lived or frequently changing hostnames, such as OAuth callback domains, per-customer SaaS subdomains and preview deployments.

NestDNS manages record data only. It does not answer DNS queries, and it has no lookup endpoint yet.

### Features

| Feature | Status | Notes |
| --- | --- | --- |
| Landing page | ✅ Built | Product overview, interactive "How It Works" steps and API examples |
| Create, list and delete records | ✅ Built | Managed from the dashboard or the API |
| Google sign-in | ✅ Built | OAuth 2.0 code flow with a 7-day JWT in an HTTP-only cookie |
| Redis and PostgreSQL storage | ✅ Built | Written on create, removed from both on delete |
| TTL expiry | 🚧 Partial | The TTL is saved, but Redis keys never expire |
| Record lookup | 🚧 Not built | Nothing reads records back from Redis |
| Analytics | 🚧 Not built | The dashboard card is a placeholder |

## Demo

The app is shown running locally with sample data.

### Create a record

Fill in the subdomain, type, target and TTL, then find the new record in the list.

<p align="center">
  <img src="docs/assets/gifs/create-record.gif" alt="Creating demo.pawpick.store as an A record and seeing it in the records list" width="800">
</p>

### Delete a record

Deleting asks for confirmation, then refreshes the list.

<p align="center">
  <img src="docs/assets/gifs/delete-record.gif" alt="Deleting preview-42.pawpick.store through the confirmation dialog" width="800">
</p>

### Landing page tour

<p align="center">
  <img src="docs/assets/gifs/landing-tour.gif" alt="Scrolling through the landing page and stepping through How It Works" width="800">
</p>

### Screenshots

| Landing page | Sign in |
| :---: | :---: |
| <img src="docs/assets/screenshots/landing-hero.png" alt="Landing page hero" width="420"> | <img src="docs/assets/screenshots/login.png" alt="Sign-in page with the Continue with Google button" width="420"> |
| **Dashboard** | **Create record** |
| <img src="docs/assets/screenshots/dashboard.png" alt="Dashboard with account information and quick actions" width="420"> | <img src="docs/assets/screenshots/create-record-form.png" alt="Create DNS Record form" width="420"> |
| **Records list** | **Delete confirmation** |
| <img src="docs/assets/screenshots/records.png" alt="Table of DNS records" width="420"> | <img src="docs/assets/screenshots/delete-confirm.png" alt="Delete confirmation dialog" width="420"> |

<details>
<summary><b>More screenshots</b></summary>
<br>

| Features section | How It Works |
| :---: | :---: |
| <img src="docs/assets/screenshots/landing-features.png" alt="Landing page features section" width="420"> | <img src="docs/assets/screenshots/landing-how-it-works.png" alt="Landing page How It Works section" width="420"> |
| **Sign-in success** | **No records yet** |
| <img src="docs/assets/screenshots/verify-login.png" alt="Successful sign-in message" width="420"> | <img src="docs/assets/screenshots/records-empty.png" alt="Empty records list" width="420"> |

</details>

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, Tailwind CSS 4, Axios, Vite 7 |
| Backend | Node.js (ES modules), Express 5 |
| Database | PostgreSQL through Prisma 7 and the `pg` driver adapter |
| Cache | Redis through ioredis |
| Authentication | Google OAuth 2.0, JSON Web Tokens |
| Tooling | ESLint 9, nodemon |

## Architecture

```mermaid
flowchart LR
    U([User]) --> C

    subgraph Client["client: React + Vite"]
        C[Pages] --> AC[AuthContext]
    end

    subgraph Server["server: Express"]
        AR["/api/auth/google"] --> UC[User controller]
        DR["/api/domain"] --> MW[verifyJwt] --> SC[Subdomain controller]
    end

    AC -->|session check, logout| AR
    C -->|create, list, delete| DR
    UC <-->|OAuth 2.0| G[Google]
    UC --> PG[(PostgreSQL)]
    SC --> PG
    SC --> R[(Redis)]
```

### Sign-in flow

```mermaid
sequenceDiagram
    actor U as User
    participant C as Client
    participant S as Server
    participant G as Google
    participant P as PostgreSQL

    U->>C: Continue with Google
    C->>S: GET /api/auth/google/redirect
    S-->>U: Redirect to Google consent
    U->>G: Approve
    G->>S: GET /api/auth/google/callback?code=...
    S->>G: Exchange code, fetch profile
    S->>P: Find or create user
    S-->>C: Set accessToken cookie, redirect to /oauth-success/verify
    C->>S: GET /api/auth/google/userverify
    S-->>C: User profile
    C->>U: Show dashboard
```

### Creating a record

```mermaid
sequenceDiagram
    participant C as Dashboard
    participant S as Server
    participant R as Redis
    participant P as PostgreSQL

    C->>C: Check the name ends with .pawpick.store
    C->>S: POST /api/domain/register
    S->>S: Verify JWT cookie
    S->>R: SET subdomain to record JSON
    S->>P: Insert dnsRecord row
    S-->>C: 200 Subdomain data cached successfully
```

### Data model

`userId` holds the owner's `User.id`. The schema does not declare a foreign key, so the database does not enforce the link.

```mermaid
erDiagram
    User ||..o{ dnsRecord : "owns (by userId)"
    User {
        string id PK "uuid"
        string email UK
        string name "optional"
        string authProvider
        string profilePicture "optional"
        datetime createdAt
        datetime updateAt
    }
    dnsRecord {
        string id PK "uuid"
        string userId
        string domain
        string type
        string target
        int ttl "default 3600"
        datetime createdAt
        datetime updatedAt
    }
```

## Project structure

```text
NestDNS/
├── client/                      # React frontend
│   ├── src/
│   │   ├── components/          # Landing page sections
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Session state and logout
│   │   ├── pages/               # Home, Login, VerifyLogin, Dashboard
│   │   ├── App.jsx              # Routes
│   │   └── main.jsx             # Entry point
│   └── vite.config.js
├── server/                      # Express API
│   ├── prisma/
│   │   └── schema.prisma        # User and dnsRecord models
│   ├── src/
│   │   ├── controllers/         # Google sign-in and record logic
│   │   ├── db/                  # Prisma and Redis clients
│   │   ├── middleware/          # JWT check
│   │   ├── routes/              # Auth and domain routes
│   │   └── index.js             # Entry point
│   └── prisma.config.ts
└── docs/assets/                 # Images used in this README
```

The `.agents`, `.claude` and `.windsurf` folders inside `server/` hold Prisma reference files for AI coding tools. The application does not use them.

## Getting started

### Prerequisites

- Node.js 22.18 or later, which can load Prisma's generated TypeScript client directly
- PostgreSQL
- Redis
- A Google OAuth 2.0 client from the [Google Cloud console](https://console.cloud.google.com/apis/credentials), with `http://localhost:3000/api/auth/google/callback` as an authorized redirect URI

If you use Docker, you can start both data stores with:

```bash
docker run -d --name nestdns-postgres -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=nestdns postgres:17
docker run -d --name nestdns-redis -p 6379:6379 redis:7 redis-server --requirepass redis
```

### 1. Clone and install

```bash
git clone https://github.com/ninjakedari/NestDNS.git
cd NestDNS

cd server && npm install
cd ../client && npm install
```

Installing the server also generates the Prisma client.

### 2. Configure

Create `server/.env`:

```ini
PORT=3000
FRONTEND_URL=http://localhost:5173

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/nestdns
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=redis

JWT_SECRET=replace-with-a-long-random-string

GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback
```

Create `client/.env`:

```ini
VITE_BACKEND_URL=http://localhost:3000
```

| Variable | Used for |
| --- | --- |
| `PORT` | API port. Defaults to `3000`. |
| `FRONTEND_URL` | Allowed CORS origin, and where users land after signing in |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` | Redis connection. The username is always `default`. |
| `JWT_SECRET` | Signs and verifies session tokens |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |
| `GOOGLE_CALLBACK_URL` | Must match the redirect URI registered with Google |
| `VITE_BACKEND_URL` | API address used by the client. The sign-in button has no fallback, so set it even for local development. |

### 3. Create the database tables

The repository has no migrations yet, so push the schema directly:

```bash
cd server
npx prisma db push
```

### 4. Run

Start each app in its own terminal:

```bash
cd server
npm run dev     # http://localhost:3000
```

```bash
cd client
npm run dev     # http://localhost:5173
```

## Usage

1. Open `http://localhost:5173` and select **Get Started**.
2. Select **Continue with Google** and approve access.
3. On the dashboard, select **Create DNS Record**.
4. Enter a name ending in `.pawpick.store`, choose `A` or `CNAME`, then enter a target and a TTL between 60 and 86400 seconds.
5. Select **View Records** to see, refresh or delete your records.

The `.pawpick.store` suffix is hard-coded in `client/src/pages/Dashboard.jsx`. Change it there to use your own domain.

### Scripts

| Folder | Command | What it does |
| --- | --- | --- |
| `client` | `npm run dev` | Start the Vite dev server |
| `client` | `npm run build` | Build for production into `dist/` |
| `client` | `npm run preview` | Serve the production build locally |
| `client` | `npm run lint` | Run ESLint |
| `server` | `npm run dev` | Start the API with nodemon |

There are no automated tests yet.

## API reference

Endpoints marked 🔒 need the `accessToken` cookie that is set at sign-in.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/auth/google/redirect` | Start Google sign-in |
| `GET` | `/api/auth/google/callback` | Finish sign-in and set the session cookie |
| `GET` | `/api/auth/google/userverify` 🔒 | Return the signed-in user |
| `POST` | `/api/auth/google/logout` | Clear the session cookie |
| `POST` | `/api/domain/register` 🔒 | Create a record |
| `GET` | `/api/domain/listDomains` 🔒 | List your records |
| `DELETE` | `/api/domain/deleteDomain` 🔒 | Delete a record |

A missing cookie returns `401`, and an invalid or expired token returns `403`.

**Create a record**

```bash
curl -X POST http://localhost:3000/api/domain/register \
  -H "Content-Type: application/json" \
  -b "accessToken=YOUR_TOKEN" \
  -d '{
    "subdomain": "api.pawpick.store",
    "data": { "type": "A", "target": "192.0.2.10", "ttl": 3600 }
  }'
```

```json
{ "message": "Subdomain data cached successfully" }
```

**Delete a record**

```bash
curl -X DELETE http://localhost:3000/api/domain/deleteDomain \
  -H "Content-Type: application/json" \
  -b "accessToken=YOUR_TOKEN" \
  -d '{ "subdomain": "api.pawpick.store" }'
```

```json
{ "message": "Subdomain data deleted successfully" }
```

> [!NOTE]
> The API examples on the landing page (`api.nestdns.io`, `/v1/records`, bearer API keys, `PATCH` updates) are illustrative. The server does not implement them.

## Known issues

- **TTL is not enforced.** `redis.set` is called without an expiry, so records stay until they are deleted.
- **Names are not exclusive.** Two users can register the same name, and the newer one replaces the Redis entry.
- **Deletes are not fully scoped to the owner.** Any signed-in user can remove another user's Redis entry by name. The PostgreSQL row is protected.
- **Input is checked only in the browser.** The server accepts any name, type, target or TTL.
- **Failed sign-ins look successful.** The verification page always shows its success message, then returns the user to the login page.
- **Branding is unfinished.** The sign-in pages still show an "ED" logo, and the header and footer load a placeholder logo from another site.

## Contributing

1. Fork the repository and create a branch.
2. Make your change and run `npm run lint` in `client/`. Four errors are already reported there, so check that you have not added any.
3. Open a pull request that explains what changed and how you tested it.

The [known issues](#known-issues) are a good place to start.

## License

`server/package.json` declares the ISC license. The repository does not include a `LICENSE` file yet.
