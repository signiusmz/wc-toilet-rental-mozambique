import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    preset: "node-server",
    output: {
      dir: ".output",
      serverDir: ".output/server",
      publicDir: ".output/public",
    },
  },
  vite: {
    environments: {
      client: { build: { outDir: ".nitro/node-build/client" } },
      ssr: { build: { outDir: ".nitro/node-build/server" } },
    },
  },
});