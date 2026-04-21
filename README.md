# PetroTrack — Work Order & Maintenance App

A prototype mobile app for oil & gas field technicians to manage maintenance work orders.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (Expo) |
| Backend | Node.js + Express |
| Database | PostgreSQL |
| Cache | Redis |
| File Storage | Cloudinary (free tier) |
| Containers | Docker + Docker Compose |
| CI/CD | Azure Pipelines |
| Source Control | GitHub (primary) → Azure Repos (mirror) |

## Project Structure

```
petrotrack/
├── mobile/               # React Native app (Expo)
├── backend/              # Node.js + Express REST API
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── config/
│   ├── Dockerfile
│   └── .env.example
├── infra/                # Future: Terraform IaC
├── docker-compose.yml
├── azure-pipelines.yml
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Git](https://git-scm.com/)
- VS Code with the following extensions recommended:
  - Docker
  - REST Client
  - ESLint

## Quick Start (Local Development)

### 1. Clone the repo

```powershell
git clone https://github.com/YOUR-USERNAME/petrotrack.git
cd petrotrack
```

### 2. Set up environment variables

```powershell
Copy-Item backend\.env.example backend\.env
# Then open backend\.env and fill in your values
```

### 3. Start all services with Docker Compose

```powershell
docker compose up --build
```

This starts:
- Backend API on http://localhost:3000
- PostgreSQL on port 5432
- Redis on port 6379

### 4. Start the mobile app

```powershell
cd mobile
npm install
npx expo start
```

Scan the QR code with the Expo Go app on your phone.

## Azure DevOps Setup

1. Replace `YOUR-ORG` in `azure-pipelines.yml` with your Azure DevOps organisation name
2. Set up the pipeline variables in Azure DevOps:
   - `DOCKER_HUB_USERNAME` = yasrizalhakim
   - `DOCKER_HUB_PAT` = your Docker Hub personal access token (set as secret)
3. Connect your Azure Repos mirror to this GitHub repo

## Environment Variables

See `backend/.env.example` for all required variables.

## Branching Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready, triggers pipeline |
| `dev` | Integration branch |
| `feature/xxx` | Feature development |

Always raise a PR from `feature/xxx` → `dev` → `main`.
