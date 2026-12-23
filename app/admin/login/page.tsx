import { redirect } from "next/navigation";
import { configured, authClient, isOwner } from "../../database";
import { login } from "../actions";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string }>;
}) {
  const client = await authClient();
  if (client && (await isOwner(client))) redirect("/admin");
  const { failed } = await searchParams;
  return (
    <div className="wrap section admin login">
      <h1>Owner login</h1>
      {!configured ? (
        <p role="status">Sign-in is unavailable until Supabase is connected.</p>
      ) : (
        <form action={login}>
          <label>
            Email
            <input name="email" type="email" autoComplete="username" required />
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
    </div>
  );
}
