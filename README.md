# Daily Islam — server

Express API. This folder is a **standalone** app: its own `package.json`, `.gitignore`, and `node_modules`.

## Local

```bash
copy .env.example .env
npm install
npm run dev
```

Health: http://localhost:5000/api/v1/health

## Vercel

1. New Vercel project → import **this `server` folder** as the repository root (or set Root Directory to `server`).
2. Environment variables from `.env.example`
3. Set `CLIENT_ORIGIN` to your deployed frontend origin, for example:

```
https://your-app.vercel.app
```

4. Optional: `CRON_SECRET` and a Vercel Cron hitting `/api/v1/jobs/notifications`

The serverless entry is `api/index.js`. `node-cron` does not run on Vercel; use that HTTP job route instead.

Hobby Vercel Cron is typically once per day. For minute-level prayer reminders, use a long-running host (Render, Railway, Fly) with `npm start`.
