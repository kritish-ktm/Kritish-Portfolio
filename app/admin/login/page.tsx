import { redirect } from "next/navigation";
import { configured, authClient } from "../../database";
import { deviceStatus } from "../../device";
import { login, logout } from "../actions";
import { approveDevice, requestDevice } from "../security";
import Authenticator from "./authenticator";
const issues: Record<string, string> = {
  name: "Give this browser a name.",
  limit:
    "Wait a minute between requests. You can request up to six codes per hour.",
  code: "That code is invalid or expired. After five attempts, request a new code.",
  mail: "Delivery could not be confirmed. Check your email before requesting another code.",
};
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string; issue?: string }>;
}) {
  const { failed, issue } = await searchParams;
  const client = await authClient();
  const status = client ? await deviceStatus(client) : "denied";
  if (status === "active") redirect("/admin");
  const factors =
    status === "trusted" ? await client!.auth.mfa.listFactors() : null;
  return (
    <div className="wrap section admin login">
      {status === "denied" ? (
        <>
          <h1>Owner login</h1>
          {!configured ? (
            <p role="status">
              Sign-in is unavailable until Supabase is connected.
            </p>
          ) : (
            <form action={login}>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                />
              </label>
              <label>
                Password
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </label>
              {failed && (
                <p role="alert">
                  Unable to sign in. Check your credentials and owner access.
                </p>
              )}
              <button>Sign in</button>
            </form>
          )}
        </>
      ) : (
        <>
          {status === "unknown" || status === "pending" ? (
            <>
              <h1>Approve this browser</h1>
              <p>
                Only approve a personal browser. Trust lasts up to 90 days.
                You’ll still need your authenticator when signing in.
              </p>
              {status === "pending" && (
                <form action={approveDevice}>
                  <label>
                    Eight-digit code sent to your owner email
                    <input
                      name="code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{8}"
                      maxLength={8}
                      required
                    />
                  </label>
                  <p>Expires in 10 minutes.</p>
                  <button>Approve browser</button>
                </form>
              )}
              <details open={status === "unknown"}>
                <summary>
                  {status === "pending"
                    ? "Request another code"
                    : "New browser"}
                </summary>
                <form action={requestDevice}>
                  <label>
                    Browser name
                    <input
                      name="label"
                      placeholder="Personal laptop"
                      required
                      maxLength={60}
                    />
                  </label>
                  <button>Email approval code</button>
                </form>
              </details>
            </>
          ) : factors?.data ? (
            <Authenticator
              factors={factors.data.totp.map((f) => ({
                id: f.id,
                name: f.friendly_name ?? "Authenticator",
              }))}
            />
          ) : (
            <p role="alert">Unable to verify access. Try again shortly.</p>
          )}
          {issue && Object.hasOwn(issues, issue) && (
            <p role="alert">{issues[issue]}</p>
          )}
          <form action={logout}>
            <button>Sign out</button>
          </form>
        </>
      )}
    </div>
  );
}
