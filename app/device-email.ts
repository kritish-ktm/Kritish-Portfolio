import { randomInt } from "node:crypto";
import { publicClient } from "./database";

export async function sendDeviceCode(ticket: string) {
  const { SUBMISSION_SECRET, RESEND_API_KEY, CONTACT_FROM, CONTACT_TO } =
    process.env;
  const db = publicClient();
  if (
    !db ||
    !SUBMISSION_SECRET ||
    !RESEND_API_KEY ||
    !CONTACT_FROM ||
    CONTACT_TO !== "kritishupadhyaya@gmail.com"
  )
    return false;
  const code = randomInt(100000000).toString().padStart(8, "0");
  const result = await db.rpc("issue_device_code", {
    ticket_value: ticket,
    code_value: code,
    token: SUBMISSION_SECRET,
  });
  if (result.error || result.data !== true) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + RESEND_API_KEY,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      from: CONTACT_FROM,
      to: [CONTACT_TO],
      subject: "Approve a browser for Kritish Portfolio",
      text: [
        "A browser requested access to your portfolio editor.",
        "Enter this code only in the browser where you just requested it.",
        code,
        "The code expires in 10 minutes. Approval lasts for 90 days. Never send this code to anyone.",
        "If you did not request this, ignore the code and review your account security.",
      ].join("\n\n"),
    }),
  });
  return response.ok;
}
