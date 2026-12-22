import { publicClient } from "./database";
import SubmissionForm from "./submission-form";
export default async function Comments({ post }: { post: string }) {
  const comments = await publicClient()
    ?.from("comments")
    .select("id,name,message")
    .eq("post_id", post)
    .eq("approved", true)
    .order("created_at");
  return (
    <section className="responses">
      <h2>Comments</h2>
      {comments?.data?.map((c) => (
        <article key={c.id}>
          <strong>{c.name}</strong>
          <p>{c.message}</p>
        </article>
      ))}
      <SubmissionForm post={post} />
    </section>
  );
}
