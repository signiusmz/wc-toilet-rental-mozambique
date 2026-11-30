import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { SITE_ORIGIN } from "@/data/seo";
import {
  isSitemapRouteIncluded,
  sitemapPathForLocation,
  sitemapStaticPaths,
  sitemapXML,
  type SitemapEntry,
} from "@/lib/sitemap";

const BASE_URL = SITE_ORIGIN;

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));

        if (isSitemapRouteIncluded(router.routesById["/categorias/$slug"])) {
          for (const category of CATEGORIES) {
            const location = router.buildLocation({
              to: "/categorias/$slug",
              params: { slug: category.slug.pt },
              search: () => ({}),
              hash: "",
            });
            const path = sitemapPathForLocation(router, location, "/categorias/$slug");
            if (path) entries.push({ path });
          }
        }

        if (isSitemapRouteIncluded(router.routesById["/en_/categories/$slug"])) {
          for (const category of CATEGORIES) {
            const location = router.buildLocation({
              to: "/en/categories/$slug",
              params: { slug: category.slug.en },
              search: () => ({}),
              hash: "",
            });
            const path = sitemapPathForLocation(router, location, "/en_/categories/$slug");
            if (path) entries.push({ path });
          }
        }

        if (isSitemapRouteIncluded(router.routesById["/produtos/$slug"])) {
          for (const product of PRODUCTS) {
            const location = router.buildLocation({
              to: "/produtos/$slug",
              params: { slug: product.slug.pt },
              search: () => ({}),
              hash: "",
            });
            const path = sitemapPathForLocation(router, location, "/produtos/$slug");
            if (path) entries.push({ path });
          }
        }

        if (isSitemapRouteIncluded(router.routesById["/en_/products/$slug"])) {
          for (const product of PRODUCTS) {
            const location = router.buildLocation({
              to: "/en/products/$slug",
              params: { slug: product.slug.en },
              search: () => ({}),
              hash: "",
            });
            const path = sitemapPathForLocation(router, location, "/en_/products/$slug");
            if (path) entries.push({ path });
          }
        }

        if (entries.length === 0) {
          return new Response(
            'No pages are included in this sitemap. Check route decisions and ancestor exclusions. Setting "exclude-subtree" on the root excludes the entire site.',
            { status: 404, headers: { "Cache-Control": "no-store" } },
          );
        }

        return new Response(sitemapXML(BASE_URL, entries), {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});