# Preciazo Web App (Angular 22 + Angular Material)

Responsive Frontend Web Application for **Preciazo** (PeruTech — UPC 1ASI0729), integrated with **`preciazo-platform`** RESTful Web Services via JWT Bearer authentication, featuring bilingual **i18n (`en_US` default + `es_419`)**, **ARIA a11y**, and **ACM/IEEE & CIP Terms and Conditions**.

## Organization Repositories
- **Frontend Web App (this repo):** `Open-Source-1ASI0729-2620-7750/preciazo-web-app`
- **Backend RESTful API:** `Open-Source-1ASI0729-2620-7750/preciazo-platform`
- **Landing Page:** `Open-Source-1ASI0729-2620-7750/preciazo-landing-page`
- **Technical Report:** `Open-Source-1ASI0729-2620-7750/preciazo-report`

## Portals & Features
- **Authentication (`/login`):** Role selector (`?role=buyer` / `?role=merchant`), JWT login against `POST /api/v1/authentication/sign-in`, EN/ES switcher, Terms modal.
- **Buyer Portal (`/home`, `/lists`, `/compare`, `/route`, `/verification`):** Nearby stores, featured deals, budgeted shopping lists + items CRUD, multi-store basket comparison, OSRM multi-stop route optimization, and community shelf price verification.
- **Merchant Portal (`/merchant`):** Store profile, inventory stock/pricing management, promotional campaigns, and live analytics summary.

## Local Development & Build
```bash
npm ci
npm start        # http://localhost:4200 (connects to http://localhost:8080/api/v1)
npm run build    # Production build -> dist/preciazo-frontend-app
```
