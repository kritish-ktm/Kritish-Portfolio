import { z } from "zod";
const heading = z.string().trim().min(1).max(90);
export const appearance = z.object({
  layout: z.enum(["grid", "list"]),
  columns: z.coerce.number().int().min(1).max(4),
  accent: z.string().regex(/^#[0-9a-f]{6}$/i),
  featured: heading,
  heading,
});
export type Appearance = z.infer<typeof appearance>;
export const defaults: Appearance = {
  layout: "grid",
  columns: 3,
  accent: "#18d26e",
  featured: "Featured projects",
  heading: "Projects",
};
const link = z.url({ protocol: /^https?$/ }).max(1500);
export const fields = z.object({
  title: heading,
  description: z.string().trim().max(2500),
  category: z.string().trim().max(80),
  tools: z.array(z.string().trim().min(1).max(60)).max(25),
  live_url: link.or(z.literal("")),
  github_url: z
    .url({ protocol: /^https$/, hostname: /^(www\.)?github\.com$/i })
    .or(z.literal("")),
  published: z.boolean(),
  featured: z.boolean(),
});
export const project = fields.extend({
  id: z.uuid(),
  position: z.number().int(),
  screenshot: z
    .string()
    .regex(/^projects\/[a-f0-9-]{36}\.webp$/)
    .nullable(),
});
export type Project = z.infer<typeof project>;
export function imageUrl(path: string) {
  return "/media/" + path;
}
