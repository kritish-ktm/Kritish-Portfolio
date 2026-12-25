import { z } from "zod";
import { pages } from "./content";
export const pageSlug = z
  .string()
  .max(60)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .refine((s) => !["admin", "api", "media", "images", "home"].includes(s));
export const pageSchema = z.object({
  slug: pageSlug,
  title: z.string().trim().min(1).max(42),
  body: z.string().trim().max(12000),
  enabled: z.boolean(),
});
export type SitePage = z.infer<typeof pageSchema>;
export const defaultPages = pages.map((title, i) => ({
  title,
  slug: i ? title.toLowerCase() : "index",
  body: "",
  enabled: true,
}));
export function pageUrl(slug: string) {
  return slug === "index" ? "/" : "/" + slug;
}
