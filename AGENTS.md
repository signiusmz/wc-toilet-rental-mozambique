<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project Architecture

- **Bilingual SSR catalog (`/` PT, `/en` EN, `/categorias/$slug`, `/en/categories/$slug`, `/produtos/$slug`, `/en/products/$slug`; `src/data/catalog.ts`, `src/data/content.ts`, `src/data/seo.ts`, `src/data/catalog-seo.ts`)**: Keep PT/EN copy, slugs, SEO metadata/JSON-LD, product records, `.asset.json` media pointers and Obras Express office addresses centralized in `src/data/` so all home, category, and product pages are crawlable SSR routes that stay in sync.
- All prices are on request: no price is rendered or emitted in SEO; `getProductEventPrice` returns null (tested in src/test/wc-pricing.test.ts).
- **Dual-target build (Lovable `dist/` + Node.js `.output/` via `vite.node.config.mjs`, `scripts/build-node.mjs`, `scripts/start-node.mjs`)**: Keep `vite.config.ts` untouched for Lovable Cloudflare builds in `dist/` and emit the standalone Nitro `node-server` build into `.output/` with intermediate Vite output under `.nitro/node-build/` so `npm run build` and `npm start` work on Docker/Nixpacks without affecting Lovable.
- **Admin-gated Easyhost API gateway integration (`/auth`, `/_authenticated/easyhost`, `src/lib/easyhost.server.ts`, `src/lib/easyhost.functions.ts`)**: Route all Easyhost API v1.3 calls server-side through the Lovable connector gateway (`udc_easyhost_api`) behind `requireSupabaseAuth` plus `public.has_role(..., 'admin')` (verified via `user_roles`) so credentials never reach the browser and public visitors cannot invoke account operations.
- **Router-derived XML sitemap & bilingual 404 boundaries (`src/lib/sitemap.ts`, `src/routes/sitemap[.]xml.ts`, `src/components/wc/RouteStatusPages.tsx`, `public/robots.txt`)**: Require `staticData.sitemap` on every route and derive `/sitemap.xml` dynamically from the router plus catalog slugs for the public origin (`SITE_ORIGIN`), excluding private routes, while serving branded PT/EN 404 and error boundaries across root, router defaults, and dynamic loader routes.
