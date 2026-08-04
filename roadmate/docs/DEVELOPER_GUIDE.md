# Developer Guide - Codebase Architecture & Design Patterns

This guide outlines codebase structure, folder conventions, state hooks, and API integration flows.

---

## 📂 Core Folder Structure Map

```text
roadmate/
├── apps/
│   └── admin-web/            # React + Vite Client SPA
│       ├── src/
│       │   ├── components/   # Layout elements and dashboards
│       │   ├── pages/        # Views (CRUD tables, charts)
│       │   ├── routes/       # Protected routes and dynamic lazy imports
│       │   └── services/     # Axios client mappings
├── server/
│   ├── prisma/               # Schema configuration models
│   ├── src/
│   │   ├── routes/           # Express routes and JSON databases
│   │   └── server.js         # Entrypoint
```

---

## 🎨 Architectural Design Choices
1. **No TSX / TypeScript**: Pure, fast JavaScript (.jsx / .js).
2. **JSON Database backups**: Persisted state items (e.g. notifications, category images, and backup profiles) are persisted locally to prevent database bloat, keeping PostgreSQL fast.
3. **Dynamic Route Splitting**: All pages are loaded using `React.lazy()` wrapped in `<Suspense>` containers.
4. **CSS Bar charts**: Extended lightweight CSS bars for dashboards to prevent heavy bundles.
