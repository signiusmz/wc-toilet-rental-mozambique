import { createFileRoute, notFound } from "@tanstack/react-router";
import { CategoryPage } from "@/components/wc/CategoryPage";
import { NotFoundPage, RouteErrorPage } from "@/components/wc/RouteStatusPages";
import { findCategoryBySlug } from "@/data/catalog";
import { buildCategoryRouteHead, buildUnavailableHead } from "@/data/catalog-seo";

export const Route = createFileRoute("/categorias/$slug")({
  staticData: { sitemap: true },
  loader: ({ params }) => {
    const category = findCategoryBySlug("pt", params.slug);
    if (!category) throw notFound();
    return { category };
  },
  head: ({ loaderData }) =>
    loaderData ? buildCategoryRouteHead(loaderData.category, "pt") : buildUnavailableHead("pt"),
  component: PortugueseCategoryRoute,
  notFoundComponent: () => <NotFoundPage lang="pt" />,
  errorComponent: RouteErrorPage,
});

function PortugueseCategoryRoute() {
  const { category } = Route.useLoaderData();
  return <CategoryPage category={category} lang="pt" />;
}