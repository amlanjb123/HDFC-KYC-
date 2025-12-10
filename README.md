# Digital KYC Drop-off Prototype

Frontend + backend prototype to illustrate a UX/tech solution for reducing digital KYC drop-offs. Uses plain HTML/CSS/JS on the frontend and a lightweight Express server with mock data.

## Run locally
```bash
npm install
npm start
# open http://localhost:3000
```

## Features
- Hero + KPI targets, solution pillars, and proposed journey steps.
- Embedded flowchart (`public/flowchart.svg`).
- Baseline charts (failure %, time per stage) fed by backend API (`/api/funnel`).
- Feedback form posting to `/api/feedback` (in-memory store).

## API
- `GET /api/health` — health check.
- `GET /api/funnel` — returns mocked funnel snapshot with stage metrics.
- `POST /api/feedback` — body: `{ name?, email?, area?, message }`.

## Files
- `server.js` — Express server.
- `public/index.html`, `public/styles.css`, `public/app.js` — UI.
- `public/flowchart.svg` — solution flow diagram.

