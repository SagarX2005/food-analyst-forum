# 🌿 Food Analyst Forum (FAF)

An enterprise-grade, invite-only SaaS community platform built for food safety analysts, laboratory professionals, regulatory specialists, and industry recruiters.

**Live Demo:** [Food Analyst Forum](https://faf-rho.vercel.app/)

[![Next.js 15](https://img.shields.io/badge/Next.js-15_App_Router-black?logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TypeScript 5.7+](https://img.shields.io/badge/TypeScript-5.7_Strict-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?logo=tailwindcss)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-SSR_&_Auth-3FCF8E?logo=supabase)](https://supabase.com/)
[![Vitest](https://img.shields.io/badge/Tested_with-Vitest-6E9F18?logo=vitest)](https://vitest.dev/)

---

## ✨ Platform Capabilities

- **Three-Column Community Workspace**: Sticky [Header](components/shared/header.tsx), [LeftSidebar](components/shared/left-sidebar.tsx) (primary navigation & `f/` topic communities), and [RightSidebar](components/shared/right-sidebar.tsx) (live FSSAI/NABL alerts, trending SOPs & courses) inside [MainLayout](components/layouts/main-layout.tsx), with full-bleed layouts for authentication and onboarding routes.
- **Invite-Only Access & Auth**: Public access request intake (`/request-invite`), admin review & single-use hashed token issuance (`/admin/invitations`, `/api/invitations/*`), token redemption (`/accept-invite`), email/password + Google OAuth (`/login`), and SSR route protection via [lib/supabase/middleware.ts](lib/supabase/middleware.ts).
- **Transactional Email (Brevo)**: [services/emailService.ts](services/emailService.ts) delivers invitation and confirmation emails through the Brevo Transactional Email REST API (`BREVO_API_KEY`), with automatic console logging fallback in `development` and `test`.
- **Technical Discussion Forum**: Members-only `/forum` feed with category threads, nested comments, likes, and bookmarks ([services/forumService.ts](services/forumService.ts)).
- **Regulatory News & Advisories**: Public `/news` directory, `/news/[slug]` reader view with reading-time estimation, inferred topic badges, and view tracking, plus `/admin/news` CRUD ([services/newsService.ts](services/newsService.ts)).
- **SOP Library & Resources**: Public `/resources` catalog, `/resources/[slug]` previewer, category management, download tracking (`increment_downloads` RPC), and `/admin/resources` management ([services/resourceService.ts](services/resourceService.ts)).
- **Training & Certification LMS**: `/training` course catalog, `/training/[slug]` enrollment view, `/training/create` (Recruiter / Super Admin), `/training/dashboard`, `/training/instructor`, and `/admin/training` CRUD ([services/courseService.ts](services/courseService.ts)).
- **Food Safety Jobs & Recruiter Verification**: Members-only `/jobs` board, `/jobs/my-applications`, `/apply-recruiter` verification & resubmission flow, and `/admin/recruiter-verification` organization-linked approval ([services/recruiterVerificationService.ts](services/recruiterVerificationService.ts), [services/organizationService.ts](services/organizationService.ts), [services/jobService.ts](services/jobService.ts)).
- **Directories, FLIMS & Admin Governance**: Accredited labs (`/org`, `/org/[slug]`), analysts directory (`/people`, `/members`, `/u/[username]`), `/flims` platform overview, `/api/health`, and `/admin` governance console (`users`, `roles`, `audit`, `organizations`, `security`, `health`, `settings`).

---

## 🏛 Architecture Overview

Food Analyst Forum follows a **Feature-First Clean Architecture** on the Next.js 15 App Router, separating domain services and Zod schemas from route UI and Supabase infrastructure.

```text
food-analyst-forum/
├── app/
│   ├── (main)/                 # Public, auth, and member routes (forum, news, resources, training, jobs, org, people, flims)
│   ├── admin/                  # Admin & Super Admin console (invitations, recruiter-verification, news, resources, training, governance)
│   └── api/                    # Route handlers (/api/health, /api/invitations/*)
├── components/
│   ├── ui/                     # Base UI primitives (Button, Card, Dialog, Input, Badge, Tabs)
│   ├── shared/                 # Cross-cutting chrome (Header, LeftSidebar, RightSidebar, NotificationDropdown, FileUploader)
│   ├── layouts/                # MainLayout & layout shells
│   └── [domain]/               # Domain UI components (admin, auth, forum, invitations, jobs, org, profile, resources, training)
├── features/                   # Feature schemas, domain types, and feature unit tests
├── services/                   # Typed Supabase & external API services + service unit tests
├── lib/
│   ├── supabase/               # SSR-safe browser, server, and middleware Supabase clients
│   ├── env.ts                  # Zod-validated environment configuration & server-only guards
│   └── utils.ts                # Shared helpers
├── hooks/                      # Shared React hooks (e.g. useAuth)
├── providers/                  # React Query, Theme, and App context providers
├── types/                      # Shared TypeScript definitions & database.types.ts
├── constants/                  # Application routes & constants
├── utils/                      # Pure formatting and helper utilities
├── styles/                     # Tailwind CSS v4 globals & theme tokens
├── scripts/                    # Utility scripts (e.g. cleanup-stale-server.js)
├── supabase/
│   └── migrations/             # Ordered PostgreSQL schema, RLS, RPC, and storage migrations
└── middleware.ts               # Next.js auth session refresh & route guard entry point
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: `>=20.0.0` (tested on Node `22.x`)
- **Package Manager**: `pnpm` (`packageManager: pnpm@11.20.0`)

### 1. Environment Setup

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Start Development Server

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠 Available Scripts

| Command                            | Description                                                    |
| :--------------------------------- | :------------------------------------------------------------- |
| `pnpm run dev`                     | Cleans stale dev state and starts Next.js dev server (`:3000`) |
| `pnpm run build`                   | Builds optimized Next.js production bundle                     |
| `pnpm run start`                   | Runs production server                                         |
| `pnpm run type-check`              | Runs strict TypeScript compiler check (`tsc --noEmit`)         |
| `pnpm run lint`                    | Runs ESLint checks across all files                            |
| `pnpm run lint:fix`                | Automatically fixes auto-fixable ESLint issues                 |
| `pnpm run format:check`            | Verifies code formatting with Prettier                         |
| `pnpm run format`                  | Formats `.ts`, `.tsx`, `.md`, `.json`, and `.css` files        |
| `pnpm run test`                    | Runs unit & service tests via Vitest                           |
| `pnpm run test:watch`              | Runs Vitest in interactive watch mode                          |
| `pnpm run test:coverage`           | Generates Vitest V8 code coverage reports                      |
| `pnpm run test:e2e`                | Runs end-to-end tests via Playwright                           |
| `pnpm run supabase:generate-types` | Regenerates `types/database.types.ts` from local Supabase      |

---

## 🔒 Environment Variables

Environment variables are validated via **Zod** in [lib/env.ts](lib/env.ts). Server-only helpers (`getServiceRoleKey()`, `getEmailConfig()`) explicitly throw if invoked in a browser context.

| Variable                                 | Scope       | Description                                                     |
| :--------------------------------------- | :---------- | :-------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`                    | Public      | Canonical app URL (defaults to `http://localhost:3000`)         |
| `NEXT_PUBLIC_APP_NAME`                   | Public      | Display name (defaults to `Food Analyst Forum`)                 |
| `NEXT_PUBLIC_SUPABASE_URL`               | Public      | Supabase project URL                                            |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`          | Public      | Supabase anonymous/publishable key                              |
| `NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN` | Public      | Optional Cloudflare Web Analytics beacon token                  |
| `SUPABASE_SERVICE_ROLE_KEY`              | Server-only | Admin key for privileged server routes (never expose to client) |
| `BREVO_API_KEY`                          | Server-only | Brevo transactional email API key (required in production)      |
| `EMAIL_FROM`                             | Server-only | Verified sender address (`Name <email@domain>`)                 |
| `EMAIL_REPLY_TO`                         | Server-only | Optional reply-to email address                                 |
| `NODE_ENV`                               | System      | `development`, `test`, or `production`                          |

---

## 🗄 Database & Migrations

SQL migrations in [supabase/migrations](supabase/migrations) define tables, functions/triggers, RLS policies, storage buckets, invite-only enforcement, and recruiter organization linking (`20260808000000` through `20260825000010`).

---

## 📜 Coding & Quality Standards

- **Strict TypeScript**: `strict: true`, `noImplicitAny: true`, `strictNullChecks: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`.
- **Naming Conventions**:
  - `PascalCase` for Components, Interfaces, Types.
  - `camelCase` for variables, functions, hooks, service instances.
  - `kebab-case` for file basenames and route paths.
  - `UPPER_CASE` for global immutable constants.
- **Git Commits**: Conventional Commits enforced via `commitlint.config.js` (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`, etc., lowercase subjects).
