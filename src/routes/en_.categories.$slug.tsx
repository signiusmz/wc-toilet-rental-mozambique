import { createFileRoute, notFound } from "@tanstack/react-router";
import { CategoryPage } from "@/components/wc/CategoryPage";
import { NotFoundPage, RouteErrorPage } from "@/components/wc/RouteStatusPages";
import { findCategoryBySlug } from "@/data/catalog";
import { buildCategoryRouteHead, buildUnavailableHead } from "@/data/catalog-seo";

export const Route = createFileRoute("/en_/categories/$slug")({
  staticData: { sitemap: true },
  loader: ({ params }) => {
    const category = findCategoryBySlug("en", params.slug);
    if (!category) throw notFound();
    return { category };
  },
  head: ({ loaderData }) =>
    loaderData ? buildCategoryRouteHead(loaderData.category, "en") : buildUnavailableHead("en"),
  component: EnglishCategoryRoute,
  notFoundComponent: () => <NotFoundPage lang="en" />,
  errorComponent: RouteErrorPage,
});

function EnglishCategoryRoute() {
  const { category } = Route.useLoaderData();
  return <CategoryPage category={category} lang="en" />;
}