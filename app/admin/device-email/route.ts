import { sendDeviceCode } from "../../device-email";
// Local development uses the production mailer without copying the Resend key.
// Only a one-use ticket from an authenticated owner's request can trigger delivery.
export async function POST(request: Request) {
  const ticket = request.headers.get("x-device-ticket");
  if (!ticket || !/^[a-f0-9]{64}$/.test(ticket))
    return new Response(null, { status: 400 });
  const ok = await sendDeviceCode(ticket).catch(() => false);
  return new Response(null, { status: ok ? 204 : 403 });
}
