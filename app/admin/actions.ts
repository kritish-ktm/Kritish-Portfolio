"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { deviceStatus } from "../device";
import { authClient, requireOwner } from "../database";
import { schema } from "../site";
export async function login(form: FormData) {
  const client = await authClient(true);
  const credentials = z
    .object({ email: z.email(), password: z.string().min(1).max(1024) })
    .safeParse(Object.fromEntries(form));
  if (client && credentials.success) {
    const { error } = await client.auth.signInWithPassword(credentials.data);
    if (!error) {
      if ((await deviceStatus(client)) !== "denied") redirect("/admin/login");
      await client.auth.signOut({ scope: "local" });
    }
  }
  redirect("/admin/login?failed=1");
}
export async function logout() {
  const client = await authClient(true);
  await client?.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
export async function save(_: string, form: FormData) {
  const client = await requireOwner(true);
  const value = form.get("site");
  if (typeof value !== "string" || value.length > 150000)
    return "Invalid or oversized content.";
  let input: unknown;
  try {
    input = JSON.parse(value);
  } catch {
    return "Invalid content.";
  }
  const result = schema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    return issue.path.join(" / ") + " — " + issue.message;
  }
  const { error } = await client
    .from("sections")
    .upsert(
      Object.entries(result.data).map(([slug, content]) => ({ slug, content })),
    );
  if (error) return "Save failed. Your edits are still here.";
  revalidatePath("/", "layout");
  return "Published successfully.";
}
