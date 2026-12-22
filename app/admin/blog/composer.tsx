"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { useState, useTransition } from "react";
import { slugify, type Post } from "../../blog-model";
import { savePost, deletePost, preview, uploadPostImage } from "./actions";
import Story from "../../story";

function localTime(iso?: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
export default function Composer({ post }: { post: Post | null }) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState<string | null>(post?.slug ?? null);
  const [description, setDescription] = useState(post?.body.description ?? "");
  const [date, setDate] = useState(localTime(post?.publish_at));
  const [cover, setCover] = useState(post?.cover ?? null);
  const [html, setHtml] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const [message, setMessage] = useState("");
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false },
      }),
      Image,
    ],
    content: post?.body.html ?? "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-label": "Post body",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
  });
  if (!editor) return <p>Loading editor…</p>;
  const tools = [
    ["Bold", () => editor.chain().focus().toggleBold().run()],
    ["Italic", () => editor.chain().focus().toggleItalic().run()],
    ["H2", () => editor.chain().focus().toggleHeading({ level: 2 }).run()],
    ["H3", () => editor.chain().focus().toggleHeading({ level: 3 }).run()],
    ["Bullets", () => editor.chain().focus().toggleBulletList().run()],
    ["Numbered", () => editor.chain().focus().toggleOrderedList().run()],
    ["Quote", () => editor.chain().focus().toggleBlockquote().run()],
    ["Code", () => editor.chain().focus().toggleCodeBlock().run()],
    [
      "Link",
      () => {
        const href = prompt(
          "Link URL (clear to remove)",
          editor.getAttributes("link").href ?? "https://",
        );
        if (href === null) return;
        const chain = editor.chain().focus().extendMarkRange("link");
        if (!href) chain.unsetLink().run();
        else if (/^https?:\/\//i.test(href)) chain.setLink({ href }).run();
        else setMessage("Enter an HTTP or HTTPS link.");
      },
    ],
    ["Undo", () => editor.chain().focus().undo().run()],
    ["Redo", () => editor.chain().focus().redo().run()],
  ] as const;
  function upload(file: File | undefined, inline: boolean) {
    if (!file || !editor) return;
    if (file.size > 4000000) return setMessage("Maximum upload size is 4 MB.");
    const alt = inline ? prompt("Image description for screen readers") : "";
    if (alt === null) return;
    const form = new FormData();
    form.set("image", file);
    setMessage("");
    start(async () => {
      const src = await uploadPostImage(form);
      if (!src)
        return setMessage(
          "Upload failed. Use a JPEG, PNG or WebP of at least 240 × 240 pixels and at most 4 MB.",
        );
      if (inline) editor.chain().focus().setImage({ src, alt }).run();
      else setCover(src);
    });
  }
  function save(published: boolean) {
    if (!editor) return;
    const input = {
      id: post?.id,
      title,
      slug: slug ?? slugify(title),
      description,
      publish_at: date ? new Date(date).toISOString() : null,
      cover,
      published,
      html: editor.getHTML(),
    };
    start(async () => setMessage(await savePost(input)));
  }
  return (
    <>
      {html !== null ? (
        <Story
          title={title}
          cover={cover}
          html={html}
          date={date ? new Date(date).toISOString() : null}
        />
      ) : (
        <fieldset disabled={busy}>
          <label>
            Title
            <input
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            URL slug
            <input
              value={slug ?? slugify(title)}
              onChange={(e) => setSlug(e.target.value)}
            />
          </label>
          <label>
            Summary and search description
            <textarea
              maxLength={320}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <label>
            Publication date and time (local time, leave blank for now)
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label>
            Cover image
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                upload(e.target.files?.[0], false);
                e.target.value = "";
              }}
            />
          </label>
          {cover && (
            <div>
              <img src={cover} width={280} alt="Current cover" />
              <button onClick={() => setCover(null)}>Remove cover</button>
            </div>
          )}
          <div className="tools">
            {tools.map(([label, action]) => (
              <button key={label} onClick={action}>
                {label}
              </button>
            ))}
          </div>
          <EditorContent className="writing" editor={editor} />
          <label>
            Insert image at cursor
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                upload(e.target.files?.[0], true);
                e.target.value = "";
              }}
            />
          </label>
        </fieldset>
      )}
      <div className="publish">
        <button
          disabled={busy}
          onClick={() =>
            html === null
              ? start(async () => setHtml(await preview(editor.getHTML())))
              : setHtml(null)
          }
        >
          {html === null ? "Preview" : "Back to editor"}
        </button>
        <button disabled={busy} onClick={() => save(false)}>
          {post?.published ? "Unpublish to draft" : "Save draft"}
        </button>
        <button disabled={busy} onClick={() => save(true)}>
          {date && Date.parse(date) > Date.now() ? "Schedule" : "Publish"}
        </button>
        {post && (
          <button
            disabled={busy}
            onClick={() => {
              if (confirm("Delete this post and its comments?"))
                start(async () => setMessage(await deletePost(post.id)));
            }}
          >
            Delete
          </button>
        )}
        <output>{busy ? "Working…" : message}</output>
      </div>
    </>
  );
}
