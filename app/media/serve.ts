import { publicClient, authClient, isOwner } from "../database";
export async function serve(
  folder: "projects" | "blog",
  req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (
    !/^[a-f0-9-]{36}\.webp$/.test(file) ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 404 });
  const path = folder + "/" + file;
  let image = (await publicClient()?.storage.from("renditions").download(path))
    ?.data;
  if (!image) {
    const db = await authClient();
    if (db && (await isOwner(db)))
      image = (await db.storage.from("renditions").download(path)).data;
  }
  if (!image) return new Response(null, { status: 404 });
  return new Response(image, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, no-store",
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
