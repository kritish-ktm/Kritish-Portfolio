"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { pageUrl, defaultPages, type SitePage } from "../../page-model";
import { managePage } from "./actions";
export default function PageEditor({
  page,
  restore = false,
}: {
  page?: SitePage;
  restore?: boolean;
}) {
  const [status, submit, pending] = useActionState(managePage, "");
  const [data, set] = useState(
    page ?? { title: "", body: "", enabled: false, slug: "" },
  );
  const builtIn = defaultPages.find((p) => p.slug === page?.slug);
  const create = !page || restore;
  return (
    <details className="pagePanel">
      <summary>
        {restore ? "Restore " : ""}
        {page?.title ?? "+ Create page"}{" "}
        {page && !restore && (
          <small>
            {page.enabled ? "Live" : "Off"} · {pageUrl(page.slug)}
          </small>
        )}
      </summary>
      <form action={submit}>
        <fieldset disabled={pending}>
          {page ? (
            <input type="hidden" name="slug" value={page.slug} />
          ) : (
            <label>
              URL slug
              <input
                name="slug"
                value={data.slug}
                onChange={(e) => set({ ...data, slug: e.target.value })}
                required
                maxLength={60}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
              />
            </label>
          )}
          <label>
            Page title and menu label
            <input
              name="title"
              value={data.title}
              onChange={(e) => set({ ...data, title: e.target.value })}
              required
              maxLength={42}
            />
          </label>
          <label>
            {builtIn ? "Introduction" : "Page content"}
            <textarea
              name="body"
              value={data.body}
              onChange={(e) => set({ ...data, body: e.target.value })}
              maxLength={12000}
              rows={5}
            />
          </label>
          {builtIn && (
            <Link
              href={
                ["blog", "portfolio"].includes(builtIn.slug)
                  ? "/admin/" + builtIn.slug
                  : "/admin"
              }
            >
              Edit {builtIn.title} content ↗
            </Link>
          )}
          <label>
            <input
              name="enabled"
              type="checkbox"
              checked={data.enabled}
              onChange={(e) => set({ ...data, enabled: e.target.checked })}
            />{" "}
            Visible to visitors
          </label>
          <button name="action" value={create ? "create" : "save"}>
            {create ? "Create page" : "Save changes"}
          </button>
          {!create && (
            <button
              formNoValidate
              className="removePage"
              name="action"
              value="delete"
              onClick={(e) => {
                if (
                  !confirm(
                    "Delete this page and its text? Linked content stays in the editor.",
                  )
                )
                  e.preventDefault();
              }}
            >
              Delete page
            </button>
          )}
        </fieldset>
        <output>{pending ? "Saving…" : status}</output>
      </form>
    </details>
  );
}
