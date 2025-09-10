# WorldWeaver

> **Production-ready worldbuilding CMS** built on Next.js + Supabase with strong RLS, flexible schemas, and a creator-friendly UX.

A clean Next.js 15 + TypeScript + Supabase foundation for building the WorldWeaver application.

## Prerequisites

- **Node.js** v20 (see `.nvmrc`)
- **npm** or **pnpm**

## Quickstart

1. **Clone & install**
   ```bash
   git clone <repo-url> worldweaver && cd worldweaver
   npm install
   ```

2. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to see the result.

3. **Test the setup**
   ```bash
   npm run typecheck  # TypeScript type checking
   npm test           # Unit tests with Vitest
   npm run test:e2e   # E2E tests with Playwright (after installing browsers)
   npm run lint       # ESLint
   ```

## Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm test` - Run unit tests
- `npm run test:ui` - Run unit tests with UI
- `npm run test:e2e` - Run E2E tests
- `npm run test:e2e:ui` - Run E2E tests with UI
- `npm run lint` - Run ESLint
- `npm run typecheck` - TypeScript type checking

## Project Structure

```
src/
  app/                 # Next.js App Router
    api/health/        # Healthcheck endpoint
    page.tsx          # Home page
  components/          # React components (future)
  lib/                 # Utilities (future)
  styles/              # Global styles
tests/
  unit/               # Unit tests
  e2e/                # E2E tests
  setup.ts            # Test setup
docs/                 # Documentation
scripts/              # Build scripts (future)
```

## Features

- ✅ Next.js 15 with App Router and Turbopack
- ✅ TypeScript with strict configuration
- ✅ Tailwind CSS for styling
- ✅ Vitest for unit testing
- ✅ Playwright for E2E testing
- ✅ ESLint with flat config
- ✅ Prettier for code formatting
- ✅ Husky for pre-commit hooks
- ✅ Project configuration files
- ✅ Environment variable validation with Zod
- ✅ Security headers and Next.js configuration
- ✅ Fail-fast configuration validation
- ✅ Supabase integration (client, server, anon)
- ✅ Authentication middleware and session handling
- ✅ Auth UI components and protected routes
- ✅ Cookie-based SSR authentication

## Environment Setup

1. **Copy environment template**:
   ```bash
   cp .env.example .env.local
   ```

2. **Fill in your values** in `.env.local`:
   - Supabase URL and keys (get these in Step 3)
   - App URL (http://localhost:3000 for development)
   - Optional: Vercel KV, Sentry, UploadThing credentials

3. **Validate configuration**:
   ```bash
   npm run validate-env
   ```

The app will fail fast on startup if required environment variables are missing or invalid.

## Next Steps

Continue with Step 4 of the build plan to add:
- Local Supabase setup with `supabase start`
- Database schema and migrations
- RLS policies and functions
- User profiles and initial data setup

## Authentication

The app includes a complete authentication system:

- **Sign In/Up**: `/auth/signin` and `/auth/signup`
- **Magic Links**: Passwordless authentication option
- **Protected Routes**: Middleware redirects unauthenticated users
- **Session Management**: Server-side cookie-based sessions
- **User Profile**: `/profile` shows authenticated user data

### Testing Authentication

1. Visit the home page at `http://localhost:3000`
2. Click "Sign Up" to create an account
3. Try accessing `/worlds` - you'll be redirected to sign in
4. After authentication, access `/profile` to see user data

Note: Authentication requires a running Supabase instance (Step 4).

See the planning documents in the parent directory for the complete roadmap.
