import { MetadataRoute } from "next";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://configurex.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date().toISOString();

  // Static marketing pages
  const marketingPages = [
    "",
    "/features",
    "/pricing",
    "/about",
    "/blog",
    "/docs",
    "/showcase",
    "/mockups",
    "/tools",
    "/business",
    "/careers",
    "/integrations",
    "/templates",
    "/help",
    "/contact",
    "/privacy",
    "/terms",
    "/legal",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: currentDate,
    changeFrequency: route === "" ? "daily" as const : "weekly" as const,
    priority: route === "" ? 1 : route === "/pricing" || route === "/features" ? 0.9 : 0.8,
  }));

  // App pages (lower priority for indexing)
  const appPages = [
    "/login",
    "/register",
    "/studio",
    "/demo",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: currentDate,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...marketingPages, ...appPages];
}
