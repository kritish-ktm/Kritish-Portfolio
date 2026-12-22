import { project, appearance, defaults } from "./projects";
import { publicClient } from "./database";
import type { SupabaseClient } from "@supabase/supabase-js";
export async function projects(db: SupabaseClient | null = publicClient()) {
  if (!db) return { items: [], design: defaults };
  const [rows, style] = await Promise.all([
    db.from("projects").select("*").order("position").order("id"),
    db.from("sections").select("content").eq("slug", "portfolio").maybeSingle(),
  ]);
  if (rows.error || style.error) throw Error("Unable to load portfolio");
  return {
    items: project.array().parse(rows.data),
    design: appearance.parse(style.data?.content ?? defaults),
  };
}
