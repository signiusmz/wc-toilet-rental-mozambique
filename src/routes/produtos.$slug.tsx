import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductDetailPage } from "@/components/wc/ProductDetailPage";
import { NotFoundPage, RouteErrorPage } from "@/components/wc/RouteStatusPages";
import { findProductBySlug, getCategoryById } from "@/data/catalog";
import { buildProductRouteHead, buildUnavailableHead } from "@/data/catalog-seo";

export const Route = createFileRoute("/produtos/$slug")({
  staticData: { sitemap: true },
  loader: ({ params }) => {
    const product = findProductBySlug("pt", params.slug);
    const category = product ? getCategoryById(product.category) : undefined;
    if (!product || !category) throw notFound();
    return { product, category };
  },
  head: ({ loaderData }) =>
    loaderData
      ? buildProductRouteHead(loaderData.product, loaderData.category, "pt")
      : buildUnavailableHead("pt"),
  component: PortugueseProductRoute,
  notFoundComponent: () => <NotFoundPage lang="pt" />,
  errorComponent: RouteErrorPage,
});

function PortugueseProductRoute() {
  const { product, category } = Route.useLoaderData();
  return <ProductDetailPage product={product} category={category} lang="pt" />;
}