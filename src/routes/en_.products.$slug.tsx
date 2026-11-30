import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductDetailPage } from "@/components/wc/ProductDetailPage";
import { NotFoundPage, RouteErrorPage } from "@/components/wc/RouteStatusPages";
import { findProductBySlug, getCategoryById } from "@/data/catalog";
import { buildProductRouteHead, buildUnavailableHead } from "@/data/catalog-seo";

export const Route = createFileRoute("/en_/products/$slug")({
  staticData: { sitemap: true },
  loader: ({ params }) => {
    const product = findProductBySlug("en", params.slug);
    const category = product ? getCategoryById(product.category) : undefined;
    if (!product || !category) throw notFound();
    return { product, category };
  },
  head: ({ loaderData }) =>
    loaderData
      ? buildProductRouteHead(loaderData.product, loaderData.category, "en")
      : buildUnavailableHead("en"),
  component: EnglishProductRoute,
  notFoundComponent: () => <NotFoundPage lang="en" />,
  errorComponent: RouteErrorPage,
});

function EnglishProductRoute() {
  const { product, category } = Route.useLoaderData();
  return <ProductDetailPage product={product} category={category} lang="en" />;
}