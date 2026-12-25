"use server";
import { headers } from "next/headers";
import { createHmac } from "node:crypto";
import { publicClient } from "./database";
import { submission } from "./submissions";
import { livePage } from "./page-data";
export async function submit(form: FormData) {
  const parsed = submission.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Check your fields and remove any extra links.";
  const secret = process.env.SUBMISSION_SECRET;
  const db = publicClient();
  if (!db || !secret) return "Submissions are currently unavailable.";
  const h = await headers();
  const ip =
    process.env.VERCEL === "1"
      ? h.get("x-forwarded-for")?.split(",")[0]?.trim()
      : "local";
  const key = createHmac("sha256", secret)
    .update(ip || "unknown")
    .digest("hex");
  const { website, ...payload } = parsed.data;
  if (
    !("report" in payload) &&
    !(await livePage("post" in payload ? "blog" : "contact"))
  )
    return "Submissions are currently unavailable.";
  const { data, error } = await db.rpc("receive_submission", {
    token: secret,
    client_key: key,
    payload,
  });
  if (error) return "We couldn’t save your message. Please try again later.";
  if (!data) return "Too many submissions. Please wait ten minutes.";
  if ("post" in payload) return "Comment submitted for approval.";
  if ("report" in payload) return "Report received. Thank you!";
  const { RESEND_API_KEY, CONTACT_FROM, CONTACT_TO } = process.env;
  if (RESEND_API_KEY && CONTACT_FROM && CONTACT_TO) {
    try {
      const sent = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          from: CONTACT_FROM,
          to: [CONTACT_TO],
          reply_to: payload.email,
          subject: payload.subject,
          text: payload.name + " <" + payload.email + ">\n\n" + payload.message,
        }),
      });
      if (!sent.ok) console.error("Contact notification failed", sent.status);
    } catch {
      console.error("Contact notification unavailable");
    }
  }
  return "Message received. Thank you!";
}
