# AutoPDI — Smart Vehicle Inspection & Maintenance Platform

AutoPDI is a full-stack automotive pre-delivery inspection (PDI), maintenance tracking, PDF report generation, AI diagnostic assistance, and nearby service centre discovery platform built with React, Express, Drizzle ORM, Cloud SQL (PostgreSQL), Firebase Authentication, Gemini API, and Google Maps Platform.

## Architecture & Database Schema

PostgreSQL schema defined in `src/db/schema.ts`:
- `users`: Firebase Auth UID, email, display name, role (`owner` | `inspector` | `admin`), region, distance unit (`km` | `mi`), notification preference.
- `vehicles`: User-owned vehicles with manufacturer, model, variant, manufacturing year, registration number, VIN, engine number, fuel type, odometer reading, and health status.
- `inspections`: Completed 7-stage PDI reports with inspector metadata, checklist items (`jsonb` including remarks and compressed defect photos), pass/fail/critical counts, overall result (`PASS` | `PASS WITH OBSERVATIONS` | `FAIL`), and recommended actions.
- `maintenance_records`: Component-level logs across Vehicle Maintenance, Filters, Windscreen Cleaning System, Accessories, and Lighting System.
- `ai_consultations`: Saved AI defect photograph, unusual sound, and component Q&A consultations.

## Installation

```bash
npm install
```

## Environment Configuration

Configure the variables listed in `.env.example` in your runtime secret manager (do not commit secrets):
- `GEMINI_API_KEY`: Server-side Gemini API key for AI defect/sound analysis.
- `VITE_GOOGLE_MAPS_API_KEY`: Google Maps Platform key for interactive map & Places search.
- `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`: Cloud SQL runtime connection credentials.
- `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`: Drizzle Kit schema migration credentials.
- `APP_URL`: Application base URL.

## Running & Deployment

Development server (Express + Vite middleware on port 3000):
```bash
npm run dev
```

Push Drizzle schema to PostgreSQL:
```bash
npx drizzle-kit push --config=src/db/drizzle.config.ts
```

Production build & start:
```bash
npm run build
npm start
```
