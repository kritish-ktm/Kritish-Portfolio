"use server";
import sharp from "sharp";
import { z } from "zod";
import { requireOwner } from "../../database";
import { appearance, fields } from "../../projects";
import { revalidatePath } from "next/cache";
function refresh() {
  revalidatePath("/portfolio");
  revalidatePath("/admin/portfolio");
  return "Saved.";
}
export async function designAction(_: string, form: FormData) {
  const db = await requireOwner(true);
  const parsed = appearance.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Check your layout settings.";
  const { error } = await db
    .from("sections")
    .upsert({ slug: "portfolio", content: parsed.data });
  return error ? "Could not save layout." : refresh();
}
export async function projectAction(_: string, form: FormData) {
  const db = await requireOwner(true);
  const id = String(form.get("id") || "");
  if (id && !z.uuid().safeParse(id).success) return "Invalid project.";
  const parsed = fields.safeParse({
    ...Object.fromEntries(form),
    tools: String(form.get("tools") || "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    published: form.has("published"),
    featured: form.has("featured"),
  });
  if (!parsed.success)
    return "Check " + parsed.error.issues[0].path.join(" ") + ".";
  const old = id
    ? await db.from("projects").select("screenshot").eq("id", id).single()
    : null;
  if (old?.error) return "Project unavailable.";
  const file = form.get("image");
  const upload = file instanceof File && file.size > 0;
  if (
    parsed.data.published &&
    (!parsed.data.live_url || (!upload && !old?.data?.screenshot))
  )
    return "Add a live link and screenshot to publish.";
  let screenshot = old?.data?.screenshot ?? null;
  if (upload) {
    if (file.size > 4000000) return "Choose an image smaller than 4 MB.";
    const input = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 24000000,
    });
    const path = "projects/" + crypto.randomUUID() + ".webp";
    try {
      const meta = await input.metadata();
      if (
        !["jpeg", "png", "webp"].includes(meta.format) ||
        (meta.pages && meta.pages > 1)
      )
        return "Use a still PNG, JPEG or WebP.";
      const original = await input.rotate().webp({ lossless: true }).toBuffer();
      const resized = await sharp(original)
        .resize({ width: 1500, withoutEnlargement: true })
        .webp({ quality: 84 })
        .toBuffer();
      for (const [bucket, bytes] of [
        ["originals", original],
        ["renditions", resized],
      ] as const) {
        const { error } = await db.storage
          .from(bucket)
          .upload(path, bytes, { contentType: "image/webp" });
        if (error) throw error;
      }
      screenshot = path;
    } catch {
      await cleanup(db, path);
      return "Image processing or upload failed. Try a smaller PNG, JPEG or WebP.";
    }
  }
  const row = { ...parsed.data, screenshot };
  const { error } = await (
    id
      ? db.from("projects").update(row).eq("id", id)
      : db
          .from("projects")
          .insert({ ...row, position: Math.floor(Date.now() / 1000) })
  )
    .select("id")
    .single();
  if (error) {
    if (upload && screenshot) await cleanup(db, screenshot);
    return "Save failed.";
  }
  if (upload && old?.data?.screenshot) await cleanup(db, old.data.screenshot);
  return refresh();
}
async function cleanup(
  db: Awaited<ReturnType<typeof requireOwner>>,
  path: string,
) {
  if (/^projects\/[a-f0-9-]{36}\.webp$/.test(path))
    await Promise.all(
      ["originals", "renditions"].map((bucket) =>
        db.storage.from(bucket).remove([path]),
      ),
    );
}
export async function removeProject(id: string) {
  const db = await requireOwner(true);
  const { error, data } = await db
    .from("projects")
    .delete()
    .eq("id", z.uuid().parse(id))
    .select("screenshot")
    .single();
  if (error) return "Delete failed.";
  if (data.screenshot) await cleanup(db, data.screenshot);
  return refresh();
}
export async function reorder(ids: string[]) {
  const db = await requireOwner(true);
  if (
    !z.array(z.uuid()).max(500).safeParse(ids).success ||
    new Set(ids).size !== ids.length
  )
    return "Invalid order.";
  const saved = await db.rpc("reorder_projects", { ids });
  return saved.error ? "Order could not be saved. Reload the list." : refresh();
}
