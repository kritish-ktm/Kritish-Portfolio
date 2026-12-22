import type { MetadataRoute } from "next";
import { origin } from "./origin";
import { publicClient } from "./database";
import { pages, hrefFor } from "./content";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await publicClient()
    ?.from("posts")
    .select("slug")
    .eq("published", true)
    .lte("publish_at", new Date().toISOString());
  return [
    ...pages.map((page) => ({ url: origin + hrefFor(page) })),
    ...(posts?.data ?? []).map((post) => ({
      url: origin + "/blog/" + post.slug,
    })),
  ];
}
