"use client";
import { useState, useTransition } from "react";
import { enroll, verifyFactor } from "../security";

export default function Authenticator({
  factors,
}: {
  factors: { id: string; name: string }[];
}) {
  const [setup, setSetup] = useState<Awaited<ReturnType<typeof enroll>>>(null);
  const [message, setMessage] = useState("");
  const [busy, start] = useTransition();
  return (
    <>
      <h1>{factors.length ? "Authenticator code" : "Set up MFA"}</h1>
      {!factors.length && !setup && (
        <>
          <p>
            Use an authenticator app on your phone. Keep a secure backup of your
            authenticator before changing phones.
          </p>
          <button
            disabled={busy}
            onClick={() =>
              start(async () => {
                const next = await enroll();
                setSetup(next);
                setMessage(
                  next
                    ? ""
                    : "Could not start enrollment. Reload the page and try again.",
                );
              })
            }
          >
            Set up authenticator
          </button>
        </>
      )}
      {setup && (
        <>
          <p>
            Scan this private QR code in your authenticator app. Never share it
            or send it in chat.
          </p>
          <img
            alt="Private authenticator enrollment QR code"
            src={setup.qr}
            width="240"
            height="240"
            style={{ background: "white", padding: 12 }}
          />
        </>
      )}
      {(setup || factors.length > 0) && (
        <form
          action={(form) =>
            start(async () => setMessage(await verifyFactor(form)))
          }
        >
          {factors.length > 1 ? (
            <label>
              Authenticator
              <select name="factor">
                {factors.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <input
              type="hidden"
              name="factor"
              value={setup?.id ?? factors[0].id}
            />
          )}
          <label>
            Six-digit authenticator code
            <input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
            />
          </label>
          <button disabled={busy}>Verify and continue</button>
        </form>
      )}
      {message && <p role="alert">{message}</p>}
    </>
  );
}
