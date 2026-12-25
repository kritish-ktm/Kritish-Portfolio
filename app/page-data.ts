import { cache } from "react";
import { publicClient } from "./database";
import { defaultPages, pageSchema } from "./page-model";
export const livePages = cache(async () => {
  const db = publicClient();
  if (!db) return defaultPages;
  const { data, error } = await db
    .from("site_pages")
    .select("slug,title,body,enabled")
    .eq("enabled", true)
    .order("position");
  if (error) throw Error("Unable to load public pages");
  return pageSchema.array().parse(data);
});
export async function livePage(slug: string) {
  return (await livePages()).find((p) => p.slug === slug);
}
