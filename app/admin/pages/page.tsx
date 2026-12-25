import { requireOwner } from "../../database";
import { defaultPages, pageSchema } from "../../page-model";
import PageEditor from "./editor";
export default async function Pages() {
  const db = await requireOwner();
  const { data, error } = await db
    .from("site_pages")
    .select("*")
    .order("position");
  if (error) throw Error("Unable to load pages");
  const pages = pageSchema.array().parse(data);
  const missing = defaultPages.filter(
    (d) => !pages.some((p) => p.slug === d.slug),
  );
  return (
    <div className="wrap section admin">
      <h1>Pages</h1>
      <p>
        Turn a page off to keep it as a draft. If Home is off, the first visible
        page opens instead. Removing a page keeps its linked profile, projects
        and posts.
      </p>
      {pages.map((page) => (
        <PageEditor key={page.slug} page={page} />
      ))}
      <PageEditor key={"new:" + pages.length} />
      {missing.length > 0 && (
        <>
          <h2>Restore a built-in page</h2>
          {missing.map((p) => (
            <PageEditor key={p.slug} page={{ ...p, enabled: false }} restore />
          ))}
        </>
      )}
    </div>
  );
}
