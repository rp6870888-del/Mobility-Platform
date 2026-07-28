# Deployment & Operations Guide - RoadMate Production

This manual covers deploying RoadMate to production cloud instances via Docker and Docker Compose.

---

## 🐳 Docker Production Deployment

### 1. Build and boot microservices
In the repository root (containing `docker-compose.yml`):
```bash
# Build production images and start in background
docker compose up -d --build
```
This starts:
* **Backend API server**: mapped on `http://localhost:5000`
* **Frontend Web server**: mapped on `http://localhost:8083`

### 2. Verify containers status
```bash
docker compose ps
```

---

## 🔄 Disaster Recovery & Rollback Strategy

### 1. Triggering Database Backups
A manual backup snapshot can be compiled from the admin settings dashboard under **Backup & Recovery Settings**.
Alternatively, run standard PostgreSQL backups:
```bash
pg_dump -U username -h localhost dbname > backup.sql
```

### 2. Deployment Rollbacks
To roll back to the previous stable release container:
```bash
# Revert git branch HEAD state
git checkout <previous-commit-hash>

# Re-build previous state images
docker compose up -d --build
```
This ensures zero downtime transitions.
