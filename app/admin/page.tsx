import { requireOwner, readSite } from "../database";
import Editor from "./editor";
export default async function Admin() {
  await requireOwner();
  const data = await readSite();
  return (
    <div className="wrap section admin">
      <h1>Site editor</h1>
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
