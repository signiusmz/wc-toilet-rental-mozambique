import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const env = { ...process.env };
delete env.LOVABLE_SANDBOX;
delete env.DEV_SERVER__PROJECT_PATH;
delete env.LOVABLE_NITRO_PRESET;
env.NITRO_PRESET = "node-server";

const viteBin = fileURLToPath(
  new URL("../node_modules/vite/bin/vite.js", import.meta.url),
);

const result = spawnSync(
  process.execPath,
  [viteBin, "build", "--config", "vite.node.config.mjs"],
  { stdio: "inherit", env },
);

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);