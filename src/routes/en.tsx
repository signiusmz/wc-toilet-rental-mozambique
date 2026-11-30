import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/components/wc/LandingPage";
import { buildRouteHead } from "@/data/seo";

export const Route = createFileRoute("/en")({
  staticData: { sitemap: true },
  head: () => buildRouteHead("en"),
  component: EnglishIndex,
});

function EnglishIndex() {
  return <LandingPage lang="en" />;
}