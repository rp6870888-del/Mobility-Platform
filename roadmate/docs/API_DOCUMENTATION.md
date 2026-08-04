# API Routes Mappings - RoadMate Backend

This document details REST routes available inside the admin.js middleware controller.

---

## 🔑 Administrative Auth Endpoints
* **POST /admin/login**: Initiates super admin session login.
* **POST /admin/logout**: Invalidates session cookie.

---

## 🏢 Business & Workshop Verifications
* **GET /admin/vendors**: Returns profiles list (unverified vs approved).
* **POST /admin/verify/:id**: Approve, reject, or request document resubmissions.

---

## 🛠️ Category & Listings Managers
* **GET /admin/categories**: Retrieve categories catalog.
* **POST /admin/categories**: Add category.
* **PUT /admin/categories/:id**: Edit category.
* **DELETE /admin/categories/:id**: Remove category (blocks deletion if active services remain).
* **GET /admin/listings**: Retrieve shop offerings.

---

## 💳 Subscriptions & Payments Billing
* **GET /admin/subscriptions/plans**: Retrieve billing tier options.
* **POST /admin/subscriptions/assign**: Map subscription package to active vendor workshops.
* **GET /admin/payments**: Fetch transactions log.

---

## 📊 Monitoring & System Health
* **GET /admin/health**: Returns RAM size usage, DB check latencies, and sessions count.
* **POST /admin/backup/trigger**: Executes manual system settings snapshot backup.
