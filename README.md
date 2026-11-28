# @intgetion/kit

Shared server helpers for INTGETION modules: database client, HTTP errors, logger, site URL, `cn`.

Runtime dependencies (`drizzle-orm`, `postgres`, `pino`, `next`) are peers, so each module uses one copy.

## Shared connection pool

`getSqlClient()` returns the one postgres.js client of the process (created on first call from `DATABASE_URL`). `getDb()` is `drizzle(getSqlClient())`, also one per process. Consumers with their own schema should build on the same client instead of opening a second pool:

```ts
import { drizzle } from "drizzle-orm/postgres-js";
import { getSqlClient } from "@intgetion/kit";

const db = drizzle(getSqlClient(), { schema });
```

## Client-safe subpaths

The root entry (`@intgetion/kit`) re-exports server-only code (`postgres`, `pino`, `node:crypto`), so importing it from a Next.js client component or middleware breaks the build. Import pure helpers from these subpaths instead; none of them (nor their relative imports) touch `postgres`, `drizzle-orm`, `pino`, `node:*`, `fs` or `crypto` imports:

- `@intgetion/kit/cn`
- `@intgetion/kit/email-html`
- `@intgetion/kit/errors`
- `@intgetion/kit/locale`
- `@intgetion/kit/money`
- `@intgetion/kit/product`
- `@intgetion/kit/request-id`
- `@intgetion/kit/site`
- `@intgetion/kit/tz`

Not client-safe (use the root entry on the server only): `db`, `logger`, `ssl`, `telegram-actions` (`node:crypto`), `telegram-bot` (imports the logger). `src/subpaths.test.ts` enforces this for every listed subpath.
