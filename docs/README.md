# WorldWeaver Documentation

This directory contains project documentation and guides.

## Getting Started

1. Install Node.js 20.x (see `.nvmrc`)
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`
4. Run tests: `npm test`
5. Run E2E tests: `npm run test:e2e`

## Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm test` - Run unit tests with Vitest
- `npm run test:e2e` - Run E2E tests with Playwright
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking
- `npm run validate-env` - Validate environment variables

## Testing

- Unit tests are in `tests/unit/`
- E2E tests are in `tests/e2e/`
- Test setup is in `tests/setup.ts`