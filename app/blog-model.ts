import { z } from "zod";
export const picture = /^\/media\/blog\/[0-9a-f-]{36}\.webp$/;
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const blogInput = z.object({
  id: z.uuid().optional(),
  title: z.string().trim().min(1).max(160),
  slug: z.string().trim().max(120).regex(slugPattern),
  cover: z.string().regex(picture).nullable(),
  html: z.string().max(300000),
  description: z.string().trim().max(320),
  publish_at: z.iso.datetime().nullable(),
  published: z.boolean(),
});
export type BlogInput = z.infer<typeof blogInput>;
export type Post = Omit<BlogInput, "html" | "description" | "id"> & {
  id: string;
  body: { html: string; description: string; images: string[] };
};
export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 120)
    .replace(/^-|-$/g, "");
}
export function dateLabel(iso: string | null) {
  return iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        dateStyle: "long",
        timeZone: "UTC",
      })
    : "";
}
