# VirtuIntern

A genuine virtual internship platform where students enroll in domain tracks, complete mentor-reviewed projects, and earn verifiable credentials.

## Features

- **Domain tracks** — Data Analytics, Web Development, AI & Machine Learning, Cybersecurity
- **Structured learning** — Modules with lessons, tasks, and progressive unlocks
- **Mentor review** — Human-reviewed submissions with rubric scores and feedback
- **Credentials** — Internship completion certificate, project certificates, performance report
- **Public verification** — Employers can verify certificates by ID

## Quick start

```bash
npm install
npm run db:setup
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo accounts

| Role    | Email             | Password  |
|---------|-------------------|-----------|
| Student | student@demo.com  | demo1234  |
| Mentor  | mentor@demo.com   | demo1234  |
| Admin   | admin@demo.com    | demo1234  |

## Student flow

1. Register or log in as a student
2. Browse domains and enroll in a track
3. Study module content and submit tasks (GitHub / live demo links)
4. Wait for mentor approval; revisions unlock resubmission
5. Complete all modules to receive certificates and a performance report

## Mentor flow

1. Log in as mentor
2. Review pending submissions from the queue
3. Score against rubric and leave feedback
4. Approve (score ≥ 3) or request revision

## Tech stack

- Next.js 16 (App Router)
- TypeScript + Tailwind CSS
- Prisma + SQLite
- JWT session auth (jose + bcrypt)

## Deploy online (recommended: Railway)

SQLite needs persistent disk storage. **Railway** works well for this MVP.

1. Push this repo to GitHub (see below).
2. Go to [railway.app](https://railway.app) and sign in with GitHub.
3. **New Project → Deploy from GitHub repo** → select `virtuintern`.
4. Add a **Volume** mounted at `/data` (in the service settings).
5. Add environment variables:
   - `DATABASE_URL` = `file:/data/dev.db`
   - `AUTH_SECRET` = a long random string (32+ characters)
6. Redeploy. After the first deploy, open the Railway shell and run:
   ```bash
   npm run db:seed
   ```
7. Open the generated public URL (Settings → Networking → Generate domain).

**Important:** Run `db:seed` only once on production unless you want to reset demo data.

### Alternative: Vercel (requires database change)

Vercel is serverless and does **not** keep SQLite files. To use Vercel later, migrate to PostgreSQL (Neon) or Turso. For now, use Railway for the simplest live demo.

## GitHub setup

### First-time push from your machine

```bash
cd c:\Users\rudra\Desktop\STARTUP
git add .
git commit -m "Initial VirtuIntern platform MVP"
```

Create a new empty repo on GitHub (no README), then:

```bash
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/virtuintern.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## How to handle the project day to day

| Task | What to do |
|------|------------|
| **Local development** | `npm run dev` after `npm run db:setup` |
| **Change database schema** | Edit `prisma/schema.prisma`, then `npm run db:migrate` |
| **Reset demo data locally** | `npm run db:seed` |
| **Deploy updates** | Push to GitHub; Railway auto-redeploys |
| **Production env vars** | Set in Railway dashboard (never commit `.env`) |
| **Backups** | Download `/data/dev.db` from Railway volume periodically |
| **Custom domain** | Railway → Settings → Networking → Custom domain |
| **Add mentors** | Register at `/register` with role Mentor, or insert via DB |

### Security before real users

1. Change demo passwords or remove demo accounts from seed.
2. Use a strong `AUTH_SECRET` in production.
3. Enable HTTPS (Railway provides this by default).
4. Add rate limiting and email verification for production.

## Scripts

| Command            | Description           |
|--------------------|-----------------------|
| `npm run dev`      | Start dev server      |
| `npm run build`    | Production build      |
| `npm run db:setup` | Migrate and seed DB   |
| `npm run db:seed`  | Re-seed demo data     |
