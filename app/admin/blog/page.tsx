import Link from "next/link";
import { requireOwner } from "../../database";
import { dateLabel } from "../../blog-model";
export default async function BlogAdmin() {
  const db = await requireOwner();
  const { data, error } = await db
    .from("posts")
    .select("id,title,slug,publish_at,published")
    .order("created_at", { ascending: false });
  return (
    <div className="wrap section admin">
      <h1>Blog</h1>
      <Link href="/admin/blog/new">+ New post</Link>
      {error ? (
        <p role="alert">Could not load posts.</p>
      ) : data.length ? (
        data.map((post) => {
          const status = !post.published
            ? "Draft"
            : Date.parse(post.publish_at) > Date.now()
              ? "Scheduled"
              : "Published";
          return (
            <article key={post.id} className="postRow">
              <small>
                {status} {dateLabel(post.publish_at)}
              </small>
              <h2>
                <Link href={"/admin/blog/" + post.id}>{post.title}</Link>
              </h2>
              {status === "Published" && (
                <Link
                  target="_blank"
                  rel="noopener noreferrer"
                  href={"/blog/" + post.slug}
                >
                  View post ↗
                </Link>
              )}
            </article>
          );
        })
      ) : (
        <p>No posts yet.</p>
      )}
    </div>
  );
}
