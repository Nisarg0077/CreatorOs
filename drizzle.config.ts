import type { Config } from "drizzle-kit";

export default {
  schema: "./src/main/db/schema.ts",
  out: "./src/main/db/migrations",
  connectionString: "file:sqlite.db",
} satisfies Config;
