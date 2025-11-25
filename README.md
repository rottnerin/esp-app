This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Important: Database Connection Handling

This project uses `better-sqlite3` for database management. To prevent crashes during development:

### Critical Implementation Details

**Always use global instance caching** for the database connection in `lib/db.ts`:

```typescript
// Use global to persist database connection across hot reloads
const globalForDb = globalThis as unknown as {
  db: Database.Database | undefined;
};
```

**Why this matters:**
- Next.js Hot Module Reloading (HMR) can create multiple database instances
- Without global caching, stale connections cause crashes
- Proper cleanup handlers prevent database corruption

**Required cleanup handlers:**
```typescript
process.on('exit', () => {
  if (globalForDb.db) {
    globalForDb.db.close();
  }
});

process.on('SIGINT', () => {
  if (globalForDb.db) {
    globalForDb.db.close();
  }
  process.exit(0);
});
```

⚠️ **Never** use a simple module-level variable (`let db: Database | null`) as it will not persist across hot reloads and will cause crashes.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
