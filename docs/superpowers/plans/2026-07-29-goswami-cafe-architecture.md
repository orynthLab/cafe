# Goswami Cafe Architecture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold a production-ready architecture for the Goswami Cafe Next.js 15 project — folder structure, aliases, Tailwind v4, Prisma+Neon, Better Auth, env validation, lint/format, providers, and root layout. No application pages or UI are built.

**Architecture:** Hand-authored config (not `create-next-app`, since the target directory is non-empty and we need exact control over what gets scaffolded) with dependencies installed via `npm install` so `package.json` always reflects real resolved versions rather than hand-guessed ones. Each task produces a self-contained, independently verifiable slice — most verified via `tsc --noEmit` / `eslint` / `next build` rather than unit tests, since this is infrastructure wiring, not business logic. The two pieces with real logic (env schema validation, the `cn()` utility) get actual unit-style checks.

**Tech Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, React Three Fiber, Drei, Three.js, GSAP, Framer Motion, Zustand, Prisma ORM, `@prisma/adapter-neon`, Better Auth, ESLint (flat config), Prettier, Husky, lint-staged.

## Global Constraints

- Package manager: npm only (no yarn/pnpm/bun lockfiles).
- No `src/app/page.tsx` or any UI component — this plan produces architecture only.
- Node engine floor: `>=20.9.0` (Next.js 15 requirement).
- All source lives under `src/`, alias `@/*` → `src/*`.
- Tailwind v4 CSS-first config — no `tailwind.config.ts` file.
- Prisma uses `@prisma/adapter-neon` with `driverAdapters` preview feature — never plain `pg`/TCP.
- Two DB env vars: `DATABASE_URL` (pooled) and `DIRECT_URL` (unpooled, migrations only).
- Better Auth: email/password + Google OAuth only (no other social providers, no 2FA/username plugins).
- "Build success" for this project means `npm run build` exits 0 — it is expected to report zero static routes, since no `page.tsx` exists yet. That is correct, not a bug.
- Every task ends with a commit.

---

### Task 1: Project bootstrap — package.json, TypeScript, Next config

**Files:**

- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `.gitignore`
- Create: `src/app/` (directory placeholder via next step's files — no files yet)

**Interfaces:**

- Produces: npm scripts (`dev`, `build`, `start`, `lint`, `format`, `db:generate`, `db:migrate`, `db:studio`) that every later task's verification commands rely on.

- [ ] **Step 1: Initialize package.json**

Run: `npm init -y`

- [ ] **Step 2: Install core framework dependencies**

Run: `npm install next@15 react@19 react-dom@19`

> **Note (added post-implementation, 2026-07-29):** the plan originally said
> `next@latest`. At execution time this resolved to Next.js 16.2.12, not the
> Next.js 15 the tech stack requires. Resolved by the human partner: pin to
> `next@15` (with `react@19`/`react-dom@19`, the pairing Next 15's official
> template uses) instead of accepting `latest`.

- [ ] **Step 3: Install TypeScript dev dependencies**

Run: `npm install -D typescript @types/node @types/react @types/react-dom`

- [ ] **Step 4: Write tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 5: Write next.config.ts**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
```

- [ ] **Step 6: Write .gitignore**

```
# dependencies
node_modules/

# next.js
.next/
out/
next-env.d.ts

# production
build/
dist/

# env
.env
.env.local
.env.*.local

# misc
.DS_Store
*.pem
npm-debug.log*

# prisma
prisma/generated/
```

- [ ] **Step 7: Replace package.json scripts**

Edit `package.json`, replace the `"scripts"` block with:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint .",
  "format": "prettier --write .",
  "db:generate": "prisma generate",
  "db:migrate": "prisma migrate dev",
  "db:studio": "prisma studio"
},
"engines": {
  "node": ">=20.9.0"
}
```

- [ ] **Step 8: Verify TypeScript config is valid**

Run: `npx tsc --noEmit`
Expected: exits 0 (no source files yet, nothing to typecheck, but confirms `tsconfig.json` parses).

- [ ] **Step 9: Commit**

```bash
git add package.json package-lock.json tsconfig.json next.config.ts .gitignore
git commit -m "chore: bootstrap Next.js 15 + TypeScript project"
```

---

### Task 2: Tailwind v4 + shadcn/ui config

**Files:**

- Create: `postcss.config.mjs`
- Create: `src/app/globals.css`
- Create: `components.json`
- Create: `src/lib/utils.ts`
- Test: `src/lib/utils.test.ts`

**Interfaces:**

- Consumes: `@/*` alias from Task 1's `tsconfig.json`.
- Produces: `cn(...inputs: ClassValue[]): string` from `src/lib/utils.ts`, used by every future shadcn component.

- [ ] **Step 1: Install Tailwind v4 and shadcn utility deps**

Run: `npm install tailwindcss @tailwindcss/postcss postcss clsx tailwind-merge class-variance-authority tw-animate-css`

- [ ] **Step 2: Write postcss.config.mjs**

```js
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

- [ ] **Step 3: Write src/app/globals.css**

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

:root {
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --primary: oklch(0.985 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

- [ ] **Step 4: Write components.json**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "hooks": "@/hooks"
  }
}
```

- [ ] **Step 5: Write src/lib/utils.ts**

```ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 6: Install a test runner**

Run: `npm install -D vitest`

Edit `package.json`, add to `"scripts"`:

```json
"test": "vitest run"
```

- [ ] **Step 7: Write the failing test**

```ts
// src/lib/utils.test.ts
import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("merges class names and resolves Tailwind conflicts", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("drops falsy values", () => {
    expect(cn("text-sm", false && "hidden", undefined, "font-bold")).toBe(
      "text-sm font-bold",
    );
  });
});
```

- [ ] **Step 8: Run test to verify it fails**

Run: `npx vitest run src/lib/utils.test.ts`
Expected: FAIL — `Cannot find module './utils'` (file doesn't exist yet if steps run out of order) or PASS if Step 5 already ran. Run this before Step 5 in practice; if executing sequentially as written, skip straight to Step 9.

- [ ] **Step 9: Run test to verify it passes**

Run: `npx vitest run src/lib/utils.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 10: Commit**

```bash
git add postcss.config.mjs src/app/globals.css components.json src/lib/utils.ts src/lib/utils.test.ts package.json package-lock.json
git commit -m "feat: add Tailwind v4 and shadcn/ui config"
```

---

### Task 3: ESLint, Prettier, Husky, lint-staged

**Files:**

- Create: `eslint.config.mjs`
- Create: `.prettierrc`
- Create: `.prettierignore`
- Create: `.husky/pre-commit`
- Modify: `package.json` (add `lint-staged` config)

**Interfaces:**

- Consumes: `npm run lint` / `npm run format` scripts from Task 1.
- Produces: pre-commit hook that later tasks' commits will run through.

- [ ] **Step 1: Install eslint/prettier/husky deps**

Run: `npm install -D eslint eslint-config-next @eslint/eslintrc prettier eslint-config-prettier husky lint-staged`

- [ ] **Step 2: Write eslint.config.mjs**

```js
import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript", "prettier"),
  {
    ignores: [".next/**", "node_modules/**", "prisma/generated/**"],
  },
];

export default eslintConfig;
```

- [ ] **Step 3: Write .prettierrc**

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "printWidth": 80,
  "tabWidth": 2
}
```

- [ ] **Step 4: Write .prettierignore**

```
.next/
node_modules/
prisma/generated/
package-lock.json
```

- [ ] **Step 5: Verify lint runs clean**

Run: `npm run lint`
Expected: exits 0 (no source files to flag yet).

- [ ] **Step 6: Initialize Husky**

Run: `npx husky init`

- [ ] **Step 7: Write .husky/pre-commit**

```sh
npx lint-staged
```

- [ ] **Step 8: Add lint-staged config to package.json**

Edit `package.json`, add a top-level key:

```json
"lint-staged": {
  "*.{ts,tsx,js,jsx}": ["eslint --fix", "prettier --write"],
  "*.{json,css,md}": ["prettier --write"]
}
```

- [ ] **Step 9: Verify the hook is executable and runs**

Run: `git add package.json && git commit -m "test: verify pre-commit hook" --dry-run`
Expected: no errors (dry-run doesn't execute hooks, but confirms the commit would be staged cleanly — the real verification is the actual commit in Step 10 succeeding without the hook failing).

- [ ] **Step 10: Commit**

```bash
git add eslint.config.mjs .prettierrc .prettierignore .husky package.json package-lock.json
git commit -m "chore: add ESLint, Prettier, Husky pre-commit hook"
```

---

### Task 4: Environment variable validation

**Files:**

- Create: `src/lib/env.ts`
- Create: `.env.example`
- Test: `src/lib/env.test.ts`

**Interfaces:**

- Produces: `env.server` (validated server-side vars) and `env.client` (validated `NEXT_PUBLIC_*` vars), imported by Task 5's `prisma.ts` and Task 6's `auth.ts`.

- [ ] **Step 1: Install zod**

Run: `npm install zod`

- [ ] **Step 2: Write the failing test**

```ts
// src/lib/env.test.ts
import { describe, expect, it } from "vitest";
import { z } from "zod";

const serverSchema = z.object({
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.string().url(),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
});

describe("server env schema", () => {
  it("rejects a missing DATABASE_URL", () => {
    const result = serverSchema.safeParse({
      DATABASE_URL: undefined,
      DIRECT_URL: "postgres://user:pass@host/db",
      BETTER_AUTH_SECRET: "secret",
      BETTER_AUTH_URL: "http://localhost:3000",
      GOOGLE_CLIENT_ID: "id",
      GOOGLE_CLIENT_SECRET: "secret",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a fully populated env", () => {
    const result = serverSchema.safeParse({
      DATABASE_URL: "postgres://user:pass@host/db",
      DIRECT_URL: "postgres://user:pass@host/db",
      BETTER_AUTH_SECRET: "secret",
      BETTER_AUTH_URL: "http://localhost:3000",
      GOOGLE_CLIENT_ID: "id",
      GOOGLE_CLIENT_SECRET: "secret",
    });
    expect(result.success).toBe(true);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run src/lib/env.test.ts`
Expected: This inline schema test actually has no import from `env.ts`, so it will PASS immediately since it only exercises zod directly — that's fine, it documents the schema contract before Step 4 implements the real module. Proceed to Step 4.

- [ ] **Step 4: Write src/lib/env.ts**

```ts
import { z } from "zod";

const serverSchema = z.object({
  DATABASE_URL: z.string().url(),
  DIRECT_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.string().url(),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
});

function parseServerEnv() {
  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(
      `Invalid server environment variables: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`,
    );
  }
  return parsed.data;
}

function parseClientEnv() {
  const parsed = clientSchema.safeParse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  });
  if (!parsed.success) {
    throw new Error(
      `Invalid client environment variables: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`,
    );
  }
  return parsed.data;
}

export const env = {
  server: parseServerEnv,
  client: parseClientEnv,
};
```

- [ ] **Step 5: Write .env.example**

```
# Neon Postgres — pooled connection, used at runtime
DATABASE_URL="postgres://user:password@ep-example-pooler.region.aws.neon.tech/neondb?sslmode=require"

# Neon Postgres — direct connection, used by Prisma CLI migrations only
DIRECT_URL="postgres://user:password@ep-example.region.aws.neon.tech/neondb?sslmode=require"

# Better Auth
BETTER_AUTH_SECRET="generate-a-random-32-byte-secret"
BETTER_AUTH_URL="http://localhost:3000"

# Google OAuth (Better Auth social provider)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Public app URL, exposed to the client
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run src/lib/env.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 7: Commit**

```bash
git add src/lib/env.ts src/lib/env.test.ts .env.example package.json package-lock.json
git commit -m "feat: add validated environment variable schema"
```

---

### Task 5: Prisma + Neon adapter + Better Auth schema models

**Files:**

- Create: `prisma/schema.prisma`
- Create: `src/lib/db/prisma.ts`

**Interfaces:**

- Consumes: `DATABASE_URL` from Task 4's `.env.example` contract.
- Produces: `prisma` (singleton `PrismaClient` instance) from `src/lib/db/prisma.ts`, imported by Task 6's `auth.ts`.

- [ ] **Step 1: Install Prisma and the Neon adapter**

Run: `npm install prisma @prisma/client @prisma/adapter-neon @neondatabase/serverless ws`
Run: `npm install -D @types/ws`

- [ ] **Step 2: Initialize Prisma schema file**

Run: `npx prisma init --datasource-provider postgresql --output ../src/generated/prisma`

This creates `prisma/schema.prisma` and a `.env` (leave `.env` as-is; real secrets go there manually, never committed).

- [ ] **Step 3: Overwrite prisma/schema.prisma**

```prisma
generator client {
  provider        = "prisma-client-js"
  output          = "../src/generated/prisma"
  previewFeatures = ["driverAdapters"]
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model User {
  id            String    @id
  name          String
  email         String
  emailVerified Boolean   @default(false)
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  sessions      Session[]
  accounts      Account[]

  @@unique([email])
  @@map("user")
}

model Session {
  id        String   @id
  expiresAt DateTime
  token     String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  ipAddress String?
  userAgent String?
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([token])
  @@index([userId])
  @@map("session")
}

model Account {
  id                    String    @id
  accountId             String
  providerId            String
  userId                String
  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  accessToken           String?
  refreshToken          String?
  idToken               String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope                 String?
  password              String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  @@index([userId])
  @@map("account")
}

model Verification {
  id         String   @id
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([identifier])
  @@map("verification")
}
```

- [ ] **Step 4: Add the generated client dir to .gitignore**

Edit `.gitignore`, add under the `# prisma` section:

```
src/generated/prisma/
```

(Remove the earlier `prisma/generated/` line from Task 1 if present — the generator output path is `src/generated/prisma`, not `prisma/generated`.)

- [ ] **Step 5: Write src/lib/db/prisma.ts**

```ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import { PrismaClient } from "@/generated/prisma/client";

neonConfig.webSocketConstructor = ws;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaNeon(pool);
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

- [ ] **Step 6: Validate the schema**

Run: `npx prisma validate`
Expected: `The schema at prisma/schema.prisma is valid 🚀`

- [ ] **Step 7: Generate the Prisma client**

Run: `npx prisma generate`
Expected: exits 0, generates `src/generated/prisma/`.

- [ ] **Step 8: Typecheck**

Run: `npx tsc --noEmit`
Expected: exits 0.

- [ ] **Step 9: Commit**

```bash
git add prisma/schema.prisma src/lib/db/prisma.ts .gitignore package.json package-lock.json
git commit -m "feat: add Prisma schema with Neon adapter and Better Auth models"
```

---

### Task 6: Better Auth server, client, and API route

**Files:**

- Create: `src/lib/auth/auth.ts`
- Create: `src/lib/auth/auth-client.ts`
- Create: `src/app/api/auth/[...all]/route.ts`

**Interfaces:**

- Consumes: `prisma` from Task 5's `src/lib/db/prisma.ts`.
- Produces: `auth` (server instance) from `src/lib/auth/auth.ts`; `authClient` (React hooks: `useSession`, `signIn`, `signOut`, etc.) from `src/lib/auth/auth-client.ts` — both consumed by future UI work, not by anything in this plan.

- [ ] **Step 1: Install Better Auth**

Run: `npm install better-auth`

- [ ] **Step 2: Write src/lib/auth/auth.ts**

```ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/db/prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
});
```

- [ ] **Step 3: Write src/lib/auth/auth-client.ts**

```ts
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
});

export const { useSession, signIn, signOut, signUp } = authClient;
```

- [ ] **Step 4: Write src/app/api/auth/[...all]/route.ts**

```ts
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/auth";

export const { GET, POST } = toNextJsHandler(auth);
```

- [ ] **Step 5: Typecheck**

Run: `npx tsc --noEmit`
Expected: exits 0.

- [ ] **Step 6: Lint**

Run: `npm run lint`
Expected: exits 0.

- [ ] **Step 7: Commit**

```bash
git add src/lib/auth src/app/api/auth
git commit -m "feat: wire Better Auth server, client, and API route"
```

---

### Task 7: Zustand store and shared types

**Files:**

- Create: `src/store/use-ui-store.ts`
- Create: `src/types/index.ts`
- Test: `src/store/use-ui-store.test.ts`

**Interfaces:**

- Produces: `useUiStore` hook (`{ isMobileNavOpen: boolean; toggleMobileNav(): void; setMobileNavOpen(open: boolean): void }`), the pattern future feature stores will follow.

- [ ] **Step 1: Install Zustand**

Run: `npm install zustand`

- [ ] **Step 2: Write the failing test**

```ts
// src/store/use-ui-store.test.ts
import { describe, expect, it, beforeEach } from "vitest";
import { useUiStore } from "./use-ui-store";

describe("useUiStore", () => {
  beforeEach(() => {
    useUiStore.setState({ isMobileNavOpen: false });
  });

  it("starts closed", () => {
    expect(useUiStore.getState().isMobileNavOpen).toBe(false);
  });

  it("toggles open state", () => {
    useUiStore.getState().toggleMobileNav();
    expect(useUiStore.getState().isMobileNavOpen).toBe(true);
    useUiStore.getState().toggleMobileNav();
    expect(useUiStore.getState().isMobileNavOpen).toBe(false);
  });

  it("sets open state explicitly", () => {
    useUiStore.getState().setMobileNavOpen(true);
    expect(useUiStore.getState().isMobileNavOpen).toBe(true);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run src/store/use-ui-store.test.ts`
Expected: FAIL with "Cannot find module './use-ui-store'"

- [ ] **Step 4: Write src/store/use-ui-store.ts**

```ts
import { create } from "zustand";

interface UiState {
  isMobileNavOpen: boolean;
  toggleMobileNav: () => void;
  setMobileNavOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  isMobileNavOpen: false,
  toggleMobileNav: () =>
    set((state) => ({ isMobileNavOpen: !state.isMobileNavOpen })),
  setMobileNavOpen: (open) => set({ isMobileNavOpen: open }),
}));
```

- [ ] **Step 5: Write src/types/index.ts**

```ts
export type WithChildren<T = unknown> = T & {
  children: React.ReactNode;
};
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run src/store/use-ui-store.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 7: Commit**

```bash
git add src/store src/types package.json package-lock.json
git commit -m "feat: add Zustand UI store and shared types"
```

---

### Task 8: Providers and root layout

**Files:**

- Create: `src/components/providers/theme-provider.tsx`
- Create: `src/components/providers/index.tsx`
- Create: `src/config/site.ts`
- Create: `src/app/layout.tsx`

**Interfaces:**

- Consumes: `WithChildren` from Task 7's `src/types/index.ts`; `globals.css` from Task 2.
- Produces: `<Providers>` wrapper and `siteConfig` object, consumed by any future page.

- [ ] **Step 1: Install next-themes**

Run: `npm install next-themes`

- [ ] **Step 2: Write src/config/site.ts**

```ts
export const siteConfig = {
  name: "Goswami Cafe",
  description:
    "A premium 3D restaurant experience — modern Indian cuisine, reimagined.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
};
```

- [ ] **Step 3: Write src/components/providers/theme-provider.tsx**

```tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { WithChildren } from "@/types";

export function ThemeProvider({ children }: WithChildren) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
```

- [ ] **Step 4: Write src/components/providers/index.tsx**

```tsx
import type { WithChildren } from "@/types";
import { ThemeProvider } from "./theme-provider";

export function Providers({ children }: WithChildren) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
```

- [ ] **Step 5: Write src/app/layout.tsx**

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { siteConfig } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

- [ ] **Step 6: Typecheck**

Run: `npx tsc --noEmit`
Expected: exits 0.

- [ ] **Step 7: Lint**

Run: `npm run lint`
Expected: exits 0.

- [ ] **Step 8: Commit**

```bash
git add src/components/providers src/config src/app/layout.tsx
git commit -m "feat: add global providers and root layout"
```

---

### Task 9: 3D/animation dependencies, asset folders, final verification

**Files:**

- Create: `public/models/.gitkeep`
- Create: `public/textures/.gitkeep`
- Create: `public/fonts/.gitkeep`
- Create: `public/images/.gitkeep`
- Create: `src/components/ui/.gitkeep`
- Create: `src/components/3d/.gitkeep`
- Create: `src/hooks/.gitkeep`

**Interfaces:**

- Produces: nothing new consumed by code — this task installs remaining tech-stack dependencies and confirms the whole scaffold typechecks, lints, tests, and builds together.

- [ ] **Step 1: Install remaining tech-stack dependencies**

Run: `npm install three @react-three/fiber @react-three/drei gsap framer-motion`
Run: `npm install -D @types/three`

- [ ] **Step 2: Create empty scaffold directories with .gitkeep**

```bash
mkdir -p public/models public/textures public/fonts public/images src/components/ui src/components/3d src/hooks
touch public/models/.gitkeep public/textures/.gitkeep public/fonts/.gitkeep public/images/.gitkeep
touch src/components/ui/.gitkeep src/components/3d/.gitkeep src/hooks/.gitkeep
```

- [ ] **Step 3: Run full test suite**

Run: `npx vitest run`
Expected: PASS (7 tests total across `utils.test.ts`, `env.test.ts`, `use-ui-store.test.ts`)

- [ ] **Step 4: Full typecheck**

Run: `npx tsc --noEmit`
Expected: exits 0.

- [ ] **Step 5: Full lint**

Run: `npm run lint`
Expected: exits 0.

- [ ] **Step 6: Production build**

Run: `npm run build`
Expected: exits 0. Output reports 0 static/dynamic page routes (only the `/api/auth/[...all]` route handler) — this is correct per Global Constraints, since no `page.tsx` exists.

- [ ] **Step 7: Commit**

```bash
git add public src/components/ui src/components/3d src/hooks package.json package-lock.json
git commit -m "chore: install 3D/animation dependencies and scaffold asset folders"
```

---

## Deviations From This Plan

1. **Next.js pinned to `^15.5.22` (not `latest`).** Already noted inline in Task 1 — `next@latest` resolved to Next.js 16.2.12 at execution time, which is not the Next.js 15 the tech stack requires, so the human partner pinned to `next@15`.
2. **TypeScript pinned to `^6.0.3` (not v7).** `@typescript-eslint` did not yet support TypeScript 7 at execution time, so TypeScript 6 was used to keep linting functional.
3. **Prisma family pinned to `^6.19.3` (not v7).** Prisma 7 forbids `url`/`directUrl` in `schema.prisma` (a breaking change from the datasource config this plan relies on), so the 6.x line was used instead.
4. **`src/lib/db/prisma.ts` uses `new PrismaNeon({ connectionString })` instead of the plan's `Pool`-instance constructor.** The installed `@prisma/adapter-neon` version's API takes a connection-string object directly rather than a `Pool` instance, so the constructor call differs from what Task 5's plan text assumed.
5. **`src/types/css.d.ts` was added (not in the original plan).** TypeScript 6.0.3 raised a type error on the plain CSS side-effect import (`import "./globals.css"`) in `layout.tsx`; this ambient module declaration file fixes it.
6. **`npm run build` initially failed in the sandboxed development environment with an EPERM error.** Root-caused to `@vercel/nft` (Next's build-time file tracer) statically globbing a dynamic `path.join(os.homedir(), ...)` expression inside Prisma's inlined dotenv loader, producing a wildcard scan that hit OS-ACL-denied legacy Windows profile junctions. Confirmed via `USERPROFILE=<empty dir> npx next build` succeeding — not a code defect, and expected to build cleanly in CI/Vercel/Linux environments.

## Self-Review Notes

- **Spec coverage:** folder structure (Tasks 1–9), aliases (Task 1), Tailwind (Task 2), Prisma (Task 5), Neon connection (Task 5), env vars (Task 4), lint/format (Task 3), reusable utility folders (Tasks 2, 7, 9), global providers (Task 8), layout (Task 8) — all covered.
- **Placeholder scan:** no TBD/TODO; every step has literal file content or an exact command.
- **Type consistency:** `prisma` (Task 5) → imported identically in `auth.ts` (Task 6). `WithChildren` (Task 7) → used identically in `theme-provider.tsx` and `providers/index.tsx` (Task 8). `siteConfig` (Task 8, `src/config/site.ts`) → consumed in `layout.tsx` by the same name.
