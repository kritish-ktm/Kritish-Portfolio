import { notFound } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { requireOwner } from "../../../database";
import Composer from "../composer";
export default async function Edit({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const db = await requireOwner();
  const { id } = await params;
  if (id !== "new" && !z.uuid().safeParse(id).success) notFound();
  const post =
    id === "new"
      ? null
      : (await db.from("posts").select("*").eq("id", id).single()).data;
  if (id !== "new" && !post) notFound();
  return (
    <div className="wrap section admin">
      <Link href="/admin/blog">← All posts</Link>
      <h1>{post ? "Edit post" : "New post"}</h1>
      <Composer key={id} post={post} />
    </div>
  );
}
