import { livePage } from "../../page-data";
import Comments from "../../comments";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { publicClient } from "../../database";
import { slugPattern, picture, type Post } from "../../blog-model";
import { clean } from "../../blog-html";
import Story from "../../story";
type Props = { params: Promise<{ slug: string }> };
const load = cache(async (slug: string) => {
  if (!slugPattern.test(slug) || !(await livePage("blog"))) notFound();
  const db = publicClient();
  if (!db) notFound();
  const { data, error } = await db
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .lte("publish_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw Error("Post unavailable");
  if (!data) notFound();
  return data as Post;
});
export async function generateMetadata({ params }: Props) {
  const post = await load((await params).slug);
  return {
    title: post.title,
    description: post.body.description || undefined,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.body.description,
      publishedTime: post.publish_at ?? undefined,
    },
  };
}
export default async function Article({ params }: Props) {
  const post = await load((await params).slug);
  return (
    <div className="wrap section">
      <Link href="/blog">← {(await livePage("blog"))?.title}</Link>
      <Story
        title={post.title}
        cover={post.cover && picture.test(post.cover) ? post.cover : null}
        html={clean(post.body.html).html}
        date={post.publish_at}
      />
      <Comments post={post.id} />
    </div>
  );
}
