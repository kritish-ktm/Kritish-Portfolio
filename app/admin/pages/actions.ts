"use server";
import { requireOwner } from "../../database";
import { pageSchema, pageSlug } from "../../page-model";
import { revalidatePath } from "next/cache";
export async function managePage(_: string, form: FormData) {
  const db = await requireOwner(true);
  const slug = pageSlug.safeParse(form.get("slug"));
  if (!slug.success)
    return "Use a unique URL with lowercase letters, digits and hyphens. Some paths are reserved.";
  const action = form.get("action");
  const pages = db.from("site_pages");
  const row = pageSchema.safeParse({
    ...Object.fromEntries(form),
    enabled: form.has("enabled"),
  });
  if (!row.success && action !== "delete")
    return "Check the page title and content.";
  const query =
    action === "delete"
      ? pages.delete().eq("slug", slug.data)
      : action === "create" && row.success
        ? pages.insert(row.data)
        : action === "save" && row.success
          ? pages.update(row.data).eq("slug", slug.data)
          : null;
  if (!query) return "Invalid request.";
  const { error } = await query.select("slug").single();
  if (error)
    return error.code === "23505"
      ? "That URL is already in use."
      : "Could not save this page. Refresh and retry.";
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  return action === "delete" ? "Page deleted." : "Saved.";
}
