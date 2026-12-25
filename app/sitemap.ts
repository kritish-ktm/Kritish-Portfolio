import type { MetadataRoute } from "next";
import { origin } from "./origin";
import { publicClient } from "./database";
import { livePages } from "./page-data";
import { pageUrl } from "./page-model";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await livePages();
  const posts = pages.some((p) => p.slug === "blog")
    ? await publicClient()
        ?.from("posts")
        .select("slug")
        .eq("published", true)
        .lte("publish_at", new Date().toISOString())
    : null;
  return [
    ...pages.map((page) => ({ url: origin + pageUrl(page.slug) })),
    ...(posts?.data ?? []).map((post) => ({
      url: origin + "/blog/" + post.slug,
    })),
  ];
}
