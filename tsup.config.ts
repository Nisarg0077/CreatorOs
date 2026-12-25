import { defineConfig } from "tsup";
import fs from "fs";
import path from "path";

const copyMigrationsPlugin = {
  name: "copy-migrations",
  setup(build: any) {
    build.onEnd(() => {
      const src = path.resolve("src/main/db/migrations");
      const dest = path.resolve("dist/main/migrations");
      if (fs.existsSync(src)) {
        fs.mkdirSync(dest, { recursive: true });
        fs.cpSync(src, dest, { recursive: true });
      }
    });
  },
};

export default defineConfig({
  entry: ["src/main/main.ts", "src/main/preload.ts"],
  format: ["cjs"],
  target: "node20",
  clean: true,
  minify: false,
  sourcemap: true,
  external: ["electron", "@libsql/client"],
  outDir: "dist/main",
  tsconfig: "tsconfig.main.json",
  esbuildPlugins: [copyMigrationsPlugin],
});
