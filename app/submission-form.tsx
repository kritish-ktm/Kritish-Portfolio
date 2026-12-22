"use client";
import { useState, useTransition } from "react";
import { submit } from "./submit";
export default function SubmissionForm({ post }: { post?: string }) {
  const [state, set] = useState("");
  const [busy, start] = useTransition();
  return (
    <form
      className="visitor"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget,
          fields = new FormData(form);
        start(async () => {
          try {
            const result = await submit(fields);
            set(result);
            if (
              result.startsWith("Comment submitted") ||
              result.startsWith("Message received")
            )
              form.reset();
          } catch {
            set("Unable to submit. Try again later.");
          }
        });
      }}
    >
      <h2>{post ? "Leave a comment" : "Send a message"}</h2>
      {post && (
        <>
          <input type="hidden" name="post" value={post} />
          <p>Comments appear after approval.</p>
        </>
      )}
      <label hidden>
        Website
        <input tabIndex={-1} autoComplete="off" name="website" />
      </label>
      <label>
        Name
        <input name="name" autoComplete="name" required maxLength={80} />
      </label>
      {!post && (
        <>
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
            />
          </label>
          <label>
            Subject
            <input name="subject" required maxLength={160} />
          </label>
        </>
      )}
      <label>
        Message
        <textarea rows={5} name="message" required maxLength={3000} />
      </label>
      <button disabled={busy}>
        {busy ? "Sending…" : post ? "Submit comment" : "Send message"}
      </button>
      <output>{state}</output>
    </form>
  );
}
