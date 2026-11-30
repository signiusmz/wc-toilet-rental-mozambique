import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches a dedicated English SEO route at /en", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/en");

    expect(matches.at(-1)?.routeId).toBe("/en");
  });

  it("matches bilingual SEO category and product routes", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/categorias/sanitarios-portateis").at(-1)?.routeId).toBe("/categorias/$slug");
    expect(router.matchRoutes("/en/categories/portable-toilets").at(-1)?.routeId).toBe("/en_/categories/$slug");
    expect(router.matchRoutes("/produtos/sanitario-portatil-smart-vip").at(-1)?.routeId).toBe("/produtos/$slug");
    expect(router.matchRoutes("/en/products/smart-vip-portable-toilet").at(-1)?.routeId).toBe("/en_/products/$slug");
  });
});
