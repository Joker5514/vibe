<div align="center">

# 🛍️ Vibe — Royal Press Pod

**A full-stack AI-powered print-on-demand & e-commerce platform**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react)](https://react.dev/)
[![tRPC](https://img.shields.io/badge/tRPC-11-398ccb?logo=trpc)](https://trpc.io/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.44-C5F74F)](https://orm.drizzle.team/)
[![Stripe](https://img.shields.io/badge/Stripe-integrated-635bff?logo=stripe)](https://stripe.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## Overview

**Vibe** is a production-grade, full-stack e-commerce platform built around print-on-demand (custom apparel / accessories). It combines a React 19 storefront with an Express/tRPC API layer, MySQL via Drizzle ORM, AWS S3 asset management, Stripe payments, and an integrated AI shopping assistant + AI design generator — all in a single monorepo.

Internal codename: **Royal Press Pod**.

---

## ✨ Features

| Domain | Capability |
|---|---|
| 🛒 **Shopping** | Product catalog, variants, cart, wishlist, checkout |
| 🎨 **Design Tools** | Product customizer, AI-powered design generator (text-to-image via LLM) |
| 🤖 **AI Assistant** | Conversational shopping assistant (streaming, multi-turn) |
| 💳 **Payments** | Stripe checkout sessions, webhooks, order management |
| 🎰 **Engagement** | Spin-the-wheel discount gamification |
| 🤝 **Referrals** | Code-based referral system with tracking |
| 🏆 **Loyalty** | Points-based loyalty account per customer |
| 🎁 **Bundles** | Product bundle listings and detail pages |
| 🌐 **Marketplace** | Sourced/approved products marketplace router |
| 🛠️ **Admin** | Audit log viewer, admin-scoped procedures |
| 📩 **Support** | Ticketing system (create/list/view) |
| 📣 **Marketing** | Campaign and marketing router |

---

## 🏗️ Architecture

```
vibe/
├── client/                  # React 19 + Vite SPA
│   └── src/
│       ├── pages/           # Route-level page components
│       ├── components/      # Shared UI (shadcn/ui + Radix)
│       ├── _core/           # tRPC client, auth context, providers
│       ├── hooks/           # Custom React hooks
│       ├── contexts/        # React contexts (cart, auth, etc.)
│       └── lib/             # Utility helpers
│
├── server/                  # Express + tRPC API
│   ├── _core/               # tRPC init, middleware, system router, cookies
│   ├── routers/             # Feature routers (payment, assistant, design, etc.)
│   ├── db.ts                # Drizzle query functions (all DB access)
│   ├── routers.ts           # Root AppRouter — composes all sub-routers
│   └── storage.ts           # AWS S3 presigned URL helpers
│
├── shared/                  # Shared constants & types (client + server)
├── drizzle/                 # Generated migrations
├── drizzle.config.ts        # Drizzle Kit config (MySQL)
├── vite.config.ts           # Vite + tRPC dev proxy config
└── vitest.config.ts         # Test runner config
```

**Request flow:**
```
Browser → Vite Dev Server (proxy /trpc → :3000)
                         ↓
              Express HTTP Server (tsx watch)
                         ↓
              tRPC Router (type-safe RPC)
                         ↓
              Drizzle ORM → MySQL
                         ↓
              AWS S3 (assets) / Stripe (payments)
```

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, TailwindCSS 4, shadcn/ui (Radix UI), Framer Motion |
| Routing (client) | Wouter 3 |
| Server state | TanStack Query v5 + tRPC React Query adapter |
| Backend | Express 4, tRPC 11, TypeScript ESM |
| Database | MySQL via Drizzle ORM 0.44 |
| Auth | JWT (jose), HTTP-only cookies |
| Payments | Stripe SDK v22 |
| Storage | AWS S3 SDK v3, presigned URLs |
| AI | OpenAI API (assistant + design generation) |
| Testing | Vitest 2 |
| Formatting | Prettier 3 |
| Package manager | pnpm 10 |

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 20
- pnpm ≥ 10 (`npm i -g pnpm`)
- MySQL 8+ database
- AWS S3 bucket
- Stripe account
- OpenAI API key

### 1. Clone & Install

```bash
git clone https://github.com/Joker5514/vibe.git
cd vibe
pnpm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
DATABASE_URL=mysql://user:password@host:3306/vibe_db

JWT_SECRET=<64-byte hex — see .env.example for generation command>
JWT_EXPIRES_IN=7d

STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_S3_BUCKET=vibe-assets

OPENAI_API_KEY=sk-...

NODE_ENV=development
PORT=3000
CLIENT_URL=http://localhost:5173
```

### 3. Run Database Migrations

```bash
pnpm db:push
```

### 4. Start Development Server

```bash
pnpm dev
```

Opens:
- Client: `http://localhost:5173`
- API: `http://localhost:3000`

### 5. Build for Production

```bash
pnpm build
pnpm start
```

---

## 📦 Available Scripts

| Script | Description |
|---|---|
| `pnpm dev` | Start dev server (hot-reload client + server) |
| `pnpm build` | Build client (Vite) + server (esbuild) for production |
| `pnpm start` | Run production build |
| `pnpm check` | TypeScript type-check (no emit) |
| `pnpm format` | Prettier format all files |
| `pnpm test` | Run Vitest test suite |
| `pnpm db:push` | Generate & apply Drizzle migrations to DB |

---

## 🗺️ Page Routes

| Route | Page |
|---|---|
| `/` | Home / hero storefront |
| `/products` | Product catalog |
| `/products/:id` | Product detail |
| `/products/:id/customize` | Product customizer (canvas editor) |
| `/cart` | Shopping cart |
| `/checkout` | Stripe-powered checkout |
| `/orders` | Order history |
| `/orders/:id` | Order detail |
| `/orders/confirmation` | Post-purchase confirmation |
| `/wishlist` | Saved items |
| `/design-generator` | AI design generator |
| `/ai-assistant` | AI shopping assistant (chat) |
| `/spinner` | Spin-the-wheel promotion |
| `/referrals` | Referral program |
| `/loyalty` | Loyalty points dashboard |
| `/profile` | User profile |
| `/support` | Support ticket center |
| `/admin/*` | Admin panel (admin role required) |
| `/showcase` | UI component showcase |

---

## 🔌 tRPC API Surface

The AppRouter (`server/routers.ts`) exposes the following namespaces:

```
auth         → me, logout
products     → list, getById, getVariants
cart         → getOrCreate, getItems, addItem, removeItem, updateQuantity
orders       → list, getById, create
wishlist     → list, add, remove
referrals    → generateCode, list
loyalty      → getAccount, addPoints
support      → createTicket, listTickets, getTicket
bundles      → list, getById
sourcedProducts → list
admin        → auditLogs (admin role)
payment      → (Stripe checkout + webhooks)
spinner      → (gamification)
referral     → (extended referral logic)
design       → (saved designs)
marketing    → (campaigns)
assistant    → (streaming AI chat)
designGeneration → (text-to-image via LLM)
marketplace  → (sourced product listings)
system       → (health / system info)
```

All protected procedures require a valid JWT session cookie. Admin procedures additionally verify an `admin` role claim.

---

## 🔐 Security Notes

- JWT tokens are stored in **HTTP-only cookies** — not `localStorage`.
- The `.env` file is gitignored; never commit secrets.
- Admin routes are gated by `adminProcedure` middleware — verify role checks in `server/_core/trpc.ts` before deploying.
- Stripe webhooks should be verified using `STRIPE_WEBHOOK_SECRET` — confirm this is enforced in `server/routers/payment.ts`.
- AWS IAM credentials should follow the **principle of least privilege** (S3 GetObject/PutObject on the specific bucket only).
- Referral codes use `Math.random()` — consider upgrading to `nanoid` or `crypto.randomUUID()` for cryptographic randomness.

---

## 🧪 Testing

```bash
pnpm test
```

Current test coverage includes:
- `server/auth.logout.test.ts` — auth logout mutation

Extend test coverage in `server/` and `client/src/` using Vitest's `describe/it/expect` API. The `vitest.config.ts` is pre-configured for the monorepo structure.

---

## 📁 Environment Reference

See [`.env.example`](.env.example) for the full list of required environment variables with inline documentation.

---

## 📄 License

MIT © Joker5514
