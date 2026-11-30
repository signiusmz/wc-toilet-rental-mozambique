import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/components/wc/LandingPage";
import { buildRouteHead } from "@/data/seo";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => buildRouteHead("pt"),
  component: Index,
});

function Index() {
  return <LandingPage lang="pt" />;
}
