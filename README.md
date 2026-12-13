<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/BullMQ-DC382D?style=for-the-badge&logo=redis&logoColor=white" />
</p>

<h1 align="center">HireFlow — Interview Management Platform</h1>

<p align="center">
  A full-stack hiring platform that takes a candidate from <b>application → shortlist → interview → feedback → offer</b>, with separate experiences for Admins, Recruiters and Candidates.
</p>

<p align="center">
  <a href="https://hireflow-sigma-pied.vercel.app"><img src="https://img.shields.io/badge/🔗_Live_Demo-000000?style=for-the-badge" /></a>
</p>

> Replace the screenshot placeholders below with real images (see docs/ folder instructions).

---

## 📸 Screenshots

| Candidate dashboard | Job pipeline | Interview feedback |
|---|---|---|
| _add screenshot_ | _add screenshot_ | _add screenshot_ |

---

## ✨ Features

### 🔐 Authentication & roles
- Email/password auth with **JWT** and **bcrypt** password hashing
- **Email OTP** verification for registration and password reset
- Role-based access control with three roles: **ADMIN**, **RECRUITER**, **CANDIDATE**
- Protected API routes per role

### 🏢 Recruiter / Admin
- Company management
- Job posting with lifecycle status: `DRAFT → OPEN → CLOSED`
- Application pipeline: `APPLIED → SHORTLISTED → INTERVIEW → SELECTED / REJECTED`
- Interview scheduling with duration and meeting URL
- Structured interview feedback with rating, technical + communication scores and a recommendation (`STRONG_YES … STRONG_NO`)
- Admin API console for quick operations

### 👤 Candidate
- Candidate profile with skills, portfolio and resume
- Work **experience** and **education** history
- Apply to open jobs (one application per job enforced at the DB level)
- Track application status in real time

### ⚙️ Platform
- 🔔 In-app **notifications** + **Firebase web push**
- 📬 **Background email processing** with **BullMQ + Redis**
- 🧠 Indexed PostgreSQL queries (composite indexes tuned for feeds and status filters)
- 🧩 Clean Next.js App Router structure with typed Prisma client

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| ORM / DB | Prisma 7 + `@prisma/adapter-pg`, PostgreSQL |
| Auth | JWT + bcrypt, email OTP |
| Background jobs | BullMQ + ioredis |
| Notifications | Firebase (web push) |
| Validation / tooling | ESLint, tsx |

---

## 🏗 Architecture

```mermaid
flowchart LR
    UI[Next.js App Router UI] -->|fetch| API[Route Handlers /api]
    API --> AUTH[JWT + Role guards]
    API --> PRISMA[Prisma Client]
    PRISMA --> PG[(PostgreSQL)]
    API --> QUEUE[BullMQ]
    QUEUE --> REDIS[(Redis)]
    QUEUE --> WORKER[Email Worker]
    WORKER --> SMTP[Email Provider]
    API --> FCM[Firebase Cloud Messaging]
```

**Request flow:** the UI calls route handlers under `src/app/api/*`. Each handler authenticates the JWT, checks the caller's role, then reads/writes through Prisma. Side effects (emails, notifications) are pushed onto a BullMQ queue and handled by a separate worker process, keeping requests fast.

---

## 🗃 Data Model

```mermaid
erDiagram
    User ||--o| OTP : has
    User ||--o{ Company : creates
    User ||--o{ Job : creates
    User ||--o| CandidateProfile : has
    User ||--o{ Interview : conducts
    User ||--o{ InterviewFeedback : writes
    User ||--o{ Notification : receives

    Company ||--o{ Job : posts
    Job ||--o{ Application : receives
    CandidateProfile ||--o{ Application : submits
    Application ||--o{ Interview : schedules
    Interview ||--o| InterviewFeedback : has
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Redis (for the background worker)

### 1. Clone & install
```bash
git clone https://github.com/Mani0919/hireflow.git
cd hireflow
npm install
```

### 2. Configure environment
Create a `.env` file:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/hireflow"
JWT_SECRET="change-me"
REDIS_URL="redis://localhost:6379"
SMTP_HOST=""
SMTP_PORT="587"
SMTP_USER=""
SMTP_PASS=""
NEXT_PUBLIC_FIREBASE_API_KEY=""
NEXT_PUBLIC_FIREBASE_PROJECT_ID=""
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=""
NEXT_PUBLIC_FIREBASE_APP_ID=""
```

### 3. Run migrations
```bash
npx prisma migrate deploy
npx prisma generate
```

### 4. Start the app
```bash
npm run dev        # Next.js dev server  → http://localhost:3000
npm run worker     # background email worker (separate terminal)
```

### 5. Build for production
```bash
npm run build
npm start
```

---

## 📜 Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start Next.js in development |
| `npm run build` | Production build |
| `npm start` | Run the production server |
| `npm run worker` | Start the BullMQ email worker (`src/server/queues/email.worker.ts`) |
| `npm run lint` | Run ESLint |
| `postinstall` | Auto-runs `prisma generate` |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/            # Route handlers (auth, admin, jobs, interviews…)
│   ├── admin/          # Admin pages
│   └── ...             # Public/candidate pages
├── server/
│   └── queues/         # BullMQ queues + email worker
├── generated/prisma/   # Generated Prisma client
└── ...
prisma/
├── schema.prisma       # DB schema + enums
└── migrations/         # Versioned SQL migrations
public/
└── firebase-messaging-sw.js
```

---

## 🗺 Roadmap
- [ ] Recruiter analytics dashboard
- [ ] Calendar integration for interviews
- [ ] Resume parsing
- [ ] Automated test suite (Vitest + Playwright)
- [ ] Email templates

---

## 📄 License
This project is available for portfolio and learning use. Add a `LICENSE` file if you plan to open-source it formally.
