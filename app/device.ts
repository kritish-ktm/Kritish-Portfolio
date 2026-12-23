import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";

export const deviceCookie =
  process.env.VERCEL === "1" ? "__Host-portfolio-device" : "portfolio-device";
export async function deviceStatus(client: SupabaseClient) {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return "denied";
  const device = (await cookies()).get(deviceCookie)?.value ?? "";
  const result = await client.rpc("admin_device", { op: "status", device });
  if (result.error) return "unavailable";
  return typeof result.data === "string" ? result.data : "denied";
}
