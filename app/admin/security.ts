"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { authClient, requireOwner } from "../database";
import { deviceCookie, deviceStatus } from "../device";
import { sendDeviceCode } from "../device-email";
import { revalidatePath } from "next/cache";
import { logout } from "./actions";

async function session() {
  const client = await authClient(true);
  if (!client) redirect("/admin/login");
  const status = await deviceStatus(client);
  if (status === "denied" || status === "unavailable") redirect("/admin/login");
  const jar = await cookies();
  return { client, status, jar, device: jar.get(deviceCookie)?.value ?? "" };
}

export async function requestDevice(form: FormData) {
  const { client, status, jar } = await session();
  if (!["unknown", "pending"].includes(status)) redirect("/admin/login");
  const label = String(form.get("label") ?? "")
    .trim()
    .slice(0, 60);
  if (!label) redirect("/admin/login?issue=name");
  const device = randomBytes(32).toString("hex");
  const ticket = randomBytes(32).toString("hex");
  const { data } = await client.rpc("admin_device", {
    op: "request",
    device,
    arg: ticket,
    label,
  });
  if (data !== "requested") redirect("/admin/login?issue=limit");
  jar.set(deviceCookie, device, {
    httpOnly: true,
    secure: process.env.VERCEL === "1",
    sameSite: "lax",
    path: "/",
    maxAge: 90 * 86400,
  });
  const sent = await (
    process.env.VERCEL === "1" || process.env.RESEND_API_KEY
      ? sendDeviceCode(ticket)
      : fetch(
          "https://kritish-upadhyaya-portfolio.vercel.app/admin/device-email",
          {
            method: "POST",
            headers: { "x-device-ticket": ticket },
            redirect: "error",
            signal: AbortSignal.timeout(20000),
          },
        ).then((r) => r.status === 204)
  ).catch(() => false);
  redirect(sent ? "/admin/login" : "/admin/login?issue=mail");
}
export async function approveDevice(form: FormData) {
  const { client, device } = await session();
  const code = String(form.get("code") ?? "").trim();
  const { data } = await client.rpc("admin_device", {
    op: "approve",
    device,
    arg: code,
  });
  redirect(data === "trusted" ? "/admin/login" : "/admin/login?issue=code");
}

export async function enroll() {
  const { client, status } = await session();
  if (status !== "trusted") redirect("/admin/login");
  const { data, error } = await client.auth.mfa.listFactors();
  if (error || data.totp.length) return null;
  const { data: factor } = await client.auth.mfa.enroll({
    factorType: "totp",
    issuer: "Kritish Portfolio",
    friendlyName: "Portfolio " + randomBytes(4).toString("hex"),
  });
  if (!factor) return null;
  const qr = factor.totp.qr_code.split(",").slice(1).join(",");
  return {
    id: factor.id,
    qr: "data:image/svg+xml;base64," + Buffer.from(qr).toString("base64"),
  };
}

export async function verifyFactor(form: FormData) {
  const { client, status, device } = await session();
  if (status !== "trusted") redirect("/admin/login");
  const code = String(form.get("code") ?? "").trim();
  const factorId = String(form.get("factor") ?? "");
  if (!/^[0-9]{6}$/.test(code) || !/^[-a-f0-9]{36}$/.test(factorId))
    return "Enter six digits.";
  const { error } = await client.auth.mfa.challengeAndVerify({
    factorId,
    code,
  });
  if (error)
    return "Code not accepted. Try the next code from your authenticator.";
  const { data } = await client.rpc("admin_device", { op: "activate", device });
  if (data !== "active")
    return "Could not activate this session. Sign out and try again.";
  redirect("/admin");
}
export async function revokeDevice(form: FormData) {
  const client = await requireOwner(true);
  const jar = await cookies();
  const device = jar.get(deviceCookie)?.value ?? "";
  const arg = String(form.get("id"));
  const { data } = await client.rpc("admin_device", {
    op: "revoke",
    device,
    arg,
  });
  if (data !== "revoked") redirect("/admin/devices?failed=1");
  if ((await deviceStatus(client)) !== "active") {
    jar.delete(deviceCookie);
    await logout();
  }
  revalidatePath("/admin/devices");
}
