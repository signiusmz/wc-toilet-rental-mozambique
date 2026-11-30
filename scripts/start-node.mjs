import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const entryUrl = new URL("../.output/server/index.mjs", import.meta.url);
const entryPath = fileURLToPath(entryUrl);

if (!existsSync(entryPath)) {
  console.error(
    'Node.js server build not found at ".output/server/index.mjs". Run "npm run build" first.',
  );
  process.exit(1);
}

process.env.HOST = process.env.HOST || "0.0.0.0";
process.env.PORT = process.env.PORT || "3000";

await import(entryUrl.href);