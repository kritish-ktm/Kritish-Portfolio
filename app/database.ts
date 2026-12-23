import { deviceStatus } from "./device";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { initial, schema } from "./site";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
export const configured = Boolean(url && key?.startsWith("sb_publishable_"));
export async function authClient(writable = false) {
  if (!configured) return null;
  const jar = await cookies();
  return createServerClient(url!, key!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(batch) {
        if (writable)
          for (const { name, value, options } of batch)
            jar.set(name, value, {
              ...options,
              httpOnly: true,
              sameSite: "lax",
              secure: process.env.VERCEL === "1" || options.secure,
            });
      },
    },
  });
}
export async function isOwner(
  client: NonNullable<Awaited<ReturnType<typeof authClient>>>,
) {
  if ((await deviceStatus(client)) !== "active") return false;

  const result = await client.rpc("is_portfolio_owner");
  return !result.error && result.data === true;
}
export async function requireOwner(writable = false) {
  const client = await authClient(writable);
  if (!client || !(await isOwner(client))) redirect("/admin/login");
  return client;
}
export function publicClient() {
  if (!configured) return null;
  return createClient(url!, key!, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}
export const readSite = cache(async () => {
  const db = publicClient();
  if (!db) return null;
  const { data, error } = await db
    .from("sections")
    .select("slug,content")
    .in("slug", Object.keys(initial));
  if (error) return null;
  const result = schema.safeParse({
    ...initial,
    ...Object.fromEntries(data.map((row) => [row.slug, row.content])),
  });
  return result.success ? result.data : null;
});
export async function site() {
  return (await readSite()) ?? initial;
}
