"use client";
import { usePathname } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { submit } from "./submit";

export default function Report() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, start] = useTransition();
  const [message, set] = useState("");
  const sent = message.startsWith("Report received");
  return (
    <>
      <button
        className="reportButton"
        onClick={() => {
          set("");
          dialog.current?.showModal();
        }}
      >
        <i className="bi bi-flag" aria-hidden /> Report a problem
      </button>
      <dialog
        key={path}
        className="reportDialog"
        ref={dialog}
        aria-labelledby="report-title"
      >
        <form
          className="visitor"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              fields = new FormData(form);
            start(async () => {
              try {
                const response = await submit(fields);
                set(response);
                if (response.startsWith("Report received")) form.reset();
              } catch {
                set("Could not send your report. Please try again.");
              }
            });
          }}
        >
          <button
            type="button"
            className="closeReport"
            aria-label="Close report"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <h2 id="report-title">Report a problem</h2>
          <p>Page · {path.slice(0, 512)}</p>
          {!sent && (
            <>
              <input name="report" type="hidden" value={path.slice(0, 512)} />
              <label hidden>
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
              <label>
                What went wrong?
                <textarea
                  name="message"
                  rows={4}
                  required
                  maxLength={3000}
                  placeholder="What were you trying to do?"
                />
              </label>
              <label>
                Email (optional)
                <input
                  name="email"
                  type="email"
                  maxLength={254}
                  autoComplete="email"
                />
              </label>
              <p>
                Only the site owner can read your report. Please leave out
                passwords and private details.
              </p>
              <button disabled={busy}>
                {busy ? "Sending…" : "Send report"}
              </button>
            </>
          )}
          <output>{message}</output>
        </form>
      </dialog>
    </>
  );
}
