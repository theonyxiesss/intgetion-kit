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
