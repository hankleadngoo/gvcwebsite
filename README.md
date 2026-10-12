# GVC / VTicket Event Platform

A full-stack event registration and ticket-order application with a Next.js frontend and an Express/PostgreSQL backend.

## Implemented components

- Event and order API routes.
- Authentication and admin middleware.
- Receipt upload and administrator order-review endpoints.
- Email service and database schema.

## Stack and structure

```text
frontend/        Next.js, React, TypeScript, Tailwind CSS
backend/src/     Express routes, controllers, services, middleware
backend/schema.sql
backend/server.js
```

## Local development

Install frontend and backend dependencies separately:

```bash
cd backend
npm ci
```

Create a local `backend/.env` using the variable names in `.env.example`, configure PostgreSQL, and apply `schema.sql` to a disposable development database. Review seed/mock SQL before using it.

```bash
npm run dev
```

In another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Backend defaults to port 3001. Configure frontend API settings and any mail credentials required by the inspected services. Never publish real database passwords, JWT secrets, attendee records, or receipt images.

## Current limitations

The inspected upload service uses a development mock that encodes receipt images as data URLs. A production Cloudinary integration is not established by this implementation. SMTP configuration and database setup are required for the relevant flows; a clean-environment end-to-end run has not been verified here.

## Portfolio presentation

Use screenshots and synthetic orders to demonstrate registration, order creation, receipt submission, and admin review. State the team context and your implemented modules explicitly.

## Portfolio evidence

This README describes the inspected local implementation. Full model training and production integrations have not been rerun for this portfolio release. No benchmark improvement or production reliability claim is made without a reproducible report.

For team or reproduction work, document your specific changes in `docs/CONTRIBUTIONS.md` before publishing. Preserve upstream attribution and applicable licenses. Include only synthetic or redistribution-approved examples.

## Operational notes

See [docs/OPERATIONS.md](docs/OPERATIONS.md) for preserved source-project notes. Historical options may differ from the current entry points.

## Validation

See [docs/VALIDATION.md](docs/VALIDATION.md) for checks performed and their limitations.
