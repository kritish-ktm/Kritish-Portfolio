"use server";
import { requireOwner } from "../../database";
import { blogInput, type BlogInput } from "../../blog-model";
import { clean } from "../../blog-html";
import { z } from "zod";
import sharp from "sharp";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
export async function preview(html: string) {
  await requireOwner(true);
  return clean(z.string().max(300000).parse(html)).html;
}
export async function savePost(input: BlogInput) {
  const db = await requireOwner(true);
  const parsed = blogInput.safeParse(input);
  if (!parsed.success)
    return (
      "Check " +
      parsed.error.issues[0].path.join(" ") +
      ". Use lowercase letters, digits and hyphens for the URL."
    );
  const { id, html, description, ...rest } = parsed.data;
  const body = { ...clean(html), description };
  if (
    rest.published &&
    !body.html.replace(/<[^>]*>|&nbsp;/g, "").trim() &&
    !body.images.length
  )
    return "Add content before publishing.";
  const row = {
    ...rest,
    publish_at:
      rest.publish_at ?? (rest.published ? new Date().toISOString() : null),
    body,
  };
  const { error } = await (
    id
      ? db.from("posts").update(row).eq("id", id)
      : db.from("posts").insert(row)
  )
    .select("id")
    .single();
  if (error)
    return error.code === "23505"
      ? "This URL is already in use."
      : "Unable to save. Your edits are still here.";
  revalidatePath("/blog", "layout");
  redirect("/admin/blog");
}
export async function deletePost(id: string) {
  const db = await requireOwner(true);
  const { error } = await db
    .from("posts")
    .delete()
    .eq("id", z.uuid().parse(id))
    .select("id")
    .single();
  if (error) return "Unable to delete post.";
  revalidatePath("/blog", "layout");
  redirect("/admin/blog");
}
export async function uploadPostImage(form: FormData) {
  const db = await requireOwner(true);
  const file = form.get("image");
  if (!(file instanceof File) || !file.size || file.size > 4000000) return null;
  const path = "blog/" + crypto.randomUUID() + ".webp";
  try {
    const img = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 24000000,
    });
    const info = await img.metadata();
    if (!["jpeg", "webp", "png"].includes(info.format) || (info.pages ?? 1) > 1)
      return null;
    const original = await img.rotate().webp({ lossless: true }).toBuffer();
    const scaled = sharp(original).resize({
      width: 1440,
      withoutEnlargement: true,
    });
    const mark = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="216" height="42"><text x="10" y="28" fill="white" opacity=".6" stroke="black" stroke-width=".4" font-family="sans-serif" font-size="17">© Kritish Upadhyaya</text></svg>',
    );
    if (
      Math.min(info.width, info.height) < 240 ||
      Math.max(info.width, info.height) > Math.min(info.width, info.height) * 6
    )
      return null;
    const rendition = await scaled
      .composite([{ input: mark, gravity: "southeast" }])
      .webp({ quality: 82 })
      .toBuffer();
    const { error } = await db.storage
      .from("originals")
      .upload(path, original, { contentType: "image/webp" });
    if (error) return null;
    const uploaded = await db.storage
      .from("renditions")
      .upload(path, rendition, { contentType: "image/webp" });
    if (uploaded.error) {
      await db.storage.from("originals").remove([path]);
      return null;
    }
    return "/media/" + path;
  } catch {
    return null;
  }
}
