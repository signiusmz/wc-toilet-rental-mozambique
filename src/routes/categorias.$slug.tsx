import { createFileRoute, notFound } from "@tanstack/react-router";
import { CategoryPage } from "@/components/wc/CategoryPage";
import { findCategoryBySlug } from "@/data/catalog";
import { buildCategoryRouteHead, buildUnavailableHead } from "@/data/catalog-seo";

export const Route = createFileRoute("/categorias/$slug")({
  loader: ({ params }) => {
    const category = findCategoryBySlug("pt", params.slug);
    if (!category) throw notFound();
    return { category };
  },
  head: ({ loaderData }) =>
    loaderData ? buildCategoryRouteHead(loaderData.category, "pt") : buildUnavailableHead("pt"),
  component: PortugueseCategoryRoute,
});

function PortugueseCategoryRoute() {
  const { category } = Route.useLoaderData();
  return <CategoryPage category={category} lang="pt" />;
}