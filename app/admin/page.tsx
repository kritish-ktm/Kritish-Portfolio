import { requireOwner, readSite } from "../database";
import { logout } from "./actions";
import Editor from "./editor";
import Link from "next/link";
export default async function Admin() {
  await requireOwner();
  const data = await readSite();
  return (
    <div className="wrap section admin">
      <form action={logout}>
        <button>Sign out</button>
      </form>
      <h1>Site editor</h1>
      <p>
        <Link href="/admin/portfolio">Manage portfolio →</Link>
      </p>
      <p>
        <Link href="/admin/blog">Manage blog →</Link>
      </p>
      <p>
        <Link href="/admin/inbox">Comments and inbox →</Link>
      </p>
      {data ? (
        <Editor initial={data} />
      ) : (
        <p role="alert">
          Cannot load site data. Saving is disabled to protect existing content.
        </p>
      )}
    </div>
  );
}
