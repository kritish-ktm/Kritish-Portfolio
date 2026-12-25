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
async function handleReport(form: FormData) {
  "use server";
  const db = await requireOwner(true);
  const id = z.uuid().parse(form.get("id"));
  const action = z
    .enum(["resolve", "reopen", "delete"])
    .parse(form.get("action"));
  const reports = db.from("messages");
  const { error } = await (
    action === "delete"
      ? reports.delete()
      : reports.update({ resolved: action === "resolve" })
  )
    .eq("id", id)
    .not("report_path", "is", null)
    .select("id")
    .single();
  if (error) throw Error("Could not update report");
  revalidatePath("/admin/inbox");
}
export default async function Inbox() {
  const db = await requireOwner();
  const [comments, messages, reports] = await Promise.all([
    db
      .from("comments")
      .select("*,posts(title)")
      .order("approved")
      .order("created_at", { ascending: false }),
    db
      .from("messages")
      .select("*")
      .is("report_path", null)
      .order("created_at", { ascending: false }),
    db
      .from("messages")
      .select("*")
      .not("report_path", "is", null)
      .order("resolved")
      .order("created_at", { ascending: false }),
  ]);
  return (
    <div className="wrap section admin">
      <h1>Inbox</h1>
      <h2>Problem reports</h2>
      {reports.error
        ? "Could not load reports."
        : reports.data.length
          ? reports.data.map((r) => (
              <article key={r.id} className="postRow">
                <small>
                  {r.resolved ? "Resolved" : "Open"} ·{" "}
                  {new Date(r.created_at).toUTCString()}
                </small>
                <h3>{r.report_path}</h3>
                {r.email && <a href={"mailto:" + r.email}>{r.email}</a>}
                <p>{r.message}</p>
                <form action={handleReport}>
                  <input type="hidden" name="id" value={r.id} />
                  <button
                    name="action"
                    value={r.resolved ? "reopen" : "resolve"}
                  >
                    {r.resolved ? "Reopen" : "Mark resolved"}
                  </button>
                  <details>
                    <summary>Delete report</summary>
                    <button name="action" value="delete">
                      Confirm deletion
                    </button>
                  </details>
                </form>
              </article>
            ))
          : "No reports."}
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
