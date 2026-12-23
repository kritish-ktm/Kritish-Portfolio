import { cookies } from "next/headers";
import { requireOwner } from "../../database";
import { deviceCookie } from "../../device";
import { revokeDevice } from "../security";
import { dateLabel } from "../../blog-model";
type Device = {
  id: string;
  label: string;
  approved: string;
  expires: string;
  current: boolean;
};
export default async function Devices({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string }>;
}) {
  const client = await requireOwner();
  const device = (await cookies()).get(deviceCookie)?.value ?? "";
  const { data } = await client.rpc("admin_device", { op: "list", device });
  return (
    <div className="wrap section admin">
      <h1>Approved browsers</h1>
      <p>
        Signing out ends your session. Revoking a browser also removes its
        approval and blocks its sessions. Clearing cookies or switching browser
        profiles requires fresh approval.
      </p>
      {((await searchParams).failed || !Array.isArray(data)) && (
        <p role="alert">
          Unable to update devices. Please reload and try again.
        </p>
      )}
      {Array.isArray(data) &&
        data.map((d: Device) => (
          <article key={d.id} className="postRow">
            <h2>
              {d.label}
              {d.current ? " · This browser" : ""}
            </h2>
            <p>
              Approved {dateLabel(d.approved)} · Expires {dateLabel(d.expires)}
            </p>
            <details>
              <summary>Revoke access</summary>
              <form action={revokeDevice}>
                <input type="hidden" name="id" value={d.id} />
                <button>
                  {d.current ? "Revoke and sign out" : "Confirm revocation"}
                </button>
              </form>
            </details>
          </article>
        ))}
    </div>
  );
}
