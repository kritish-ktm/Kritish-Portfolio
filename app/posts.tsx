import Link from "next/link";
import { dateLabel, picture } from "./blog-model";
import { publicClient } from "./database";
export default async function Posts() {
  const db = publicClient();
  if (!db) return <p>No published posts.</p>;
  const { data, error } = await db
    .from("posts")
    .select("slug,title,cover,publish_at,description:body->>description")
    .eq("published", true)
    .lte("publish_at", new Date().toISOString())
    .order("publish_at", { ascending: false });
  if (error) return <p>Posts are temporarily unavailable.</p>;
  return data.length ? (
    <div className="posts">
      {data.map((item) => (
        <Link className="postRow" key={item.slug} href={"/blog/" + item.slug}>
          {item.cover && picture.test(item.cover) ? (
            <div
              className="cover"
              style={{ backgroundImage: "url(" + item.cover + ")" }}
            />
          ) : (
            <div aria-hidden className="postArt">
              <i className="bi bi-terminal" />
            </div>
          )}
          <div className="postExcerpt">
            <time dateTime={item.publish_at}>{dateLabel(item.publish_at)}</time>
            <h2>{item.title}</h2>
            <p>{String(item.description ?? "")}</p>
            <span>
              Read post <i aria-hidden className="bi bi-arrow-up-right" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  ) : (
    <p>No published posts.</p>
  );
}
