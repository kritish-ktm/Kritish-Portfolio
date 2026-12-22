import Link from "next/link";
import { requireOwner } from "../../database";
import { z } from "zod";
import { revalidatePath } from "next/cache";
async function moderate(form: FormData) {
  "use server";
  const db = await requireOwner(true);
  const id = z.uuid().parse(form.get("id"));
  const action = z.enum(["approve", "delete"]).parse(form.get("action"));
  const result = await (
    action === "approve"
      ? db.from("comments").update({ approved: true })
      : db.from("comments").delete()
  )
    .eq("id", id)
    .select("id")
    .single();
  if (result.error) throw Error("Unable to moderate comment.");
  revalidatePath("/admin/inbox");
  revalidatePath("/blog", "layout");
}
export default async function Inbox() {
  const db = await requireOwner();
  const [comments, messages] = await Promise.all([
    db
      .from("comments")
      .select("*,posts(title)")
      .order("approved")
      .order("created_at", { ascending: false }),
    db.from("messages").select("*").order("created_at", { ascending: false }),
  ]);
  return (
    <div className="wrap section admin">
      <Link href="/admin">← Site editor</Link>
      <h1>Inbox</h1>
      <h2>Comments</h2>
      {comments.error
        ? "Could not load comments."
        : comments.data.length
          ? comments.data.map((c) => (
              <article className="postRow" key={c.id}>
                <small>
                  {c.approved ? "Approved" : "Pending"} · {c.posts?.title}
                </small>
                <h3>{c.name}</h3>
                <p>{c.message}</p>
                <form action={moderate}>
                  <input type="hidden" name="id" value={c.id} />
                  {!c.approved && (
                    <button name="action" value="approve">
                      Approve
                    </button>
                  )}{" "}
                  <button name="action" value="delete">
                    Delete
                  </button>
                </form>
              </article>
            ))
          : "No comments."}
      <h2>Contact messages</h2>
      {messages.error
        ? "Could not load messages."
        : messages.data.length
          ? messages.data.map((m) => (
              <article className="postRow" key={m.id}>
                <small>{new Date(m.created_at).toUTCString()}</small>
                <h3>{m.subject}</h3>
                <a href={"mailto:" + m.email}>
                  {m.name} · {m.email}
                </a>
                <p>{m.message}</p>
              </article>
            ))
          : "No messages."}
    </div>
  );
}
