"use client";
import { useActionState, useState } from "react";
import type { Site } from "../site";
import { Badge } from "../ui";
import { uploadPostImage } from "./blog/actions";
import { save } from "./actions";
export default function Editor({ initial }: { initial: Site }) {
  const [data, set] = useState(initial);
  const [upload, setUpload] = useState(false);
  const [notice, setNotice] = useState("");
  const [status, submit, pending] = useActionState(save, "");
  function change(fn: (next: Site) => void) {
    const next = structuredClone(data);
    fn(next);
    set(next);
  }
  return (
    <form action={submit}>
      <input
        type="hidden"
        name="site"
        value={JSON.stringify({
          ...data,
          skills: data.skills.filter((x) => x.trim()),
          interests: data.interests.filter((x) => x.trim()),
          hero: data.hero.filter((x) => x.trim()),
        })}
      />
      <fieldset disabled={pending || upload}>
        <details open>
          <summary>Profile, ID card and contact</summary>
          <div className="cardDemo">
            <Badge
              profile={data.profile}
              card={data.card}
              socials={data.socials}
              preview
            />
          </div>
          <p>
            The card uses your profile and first four social links. The photo
            also appears on About.
          </p>
          <label>
            Portrait
            <input
              type="file"
              accept="image/jpeg,image/webp,image/png"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                e.target.value = "";
                if (file.size > 4000000)
                  return setNotice("Choose a photo under 4 MB.");
                const form = new FormData();
                form.set("image", file);
                setUpload(true);
                try {
                  const src = await uploadPostImage(form);
                  if (src) {
                    set((old) => ({
                      ...old,
                      card: { ...old.card, photo: src },
                    }));
                    setNotice("Ready to publish.");
                  } else
                    setNotice(
                      "Upload failed. Use a photo at least 240 × 240 pixels.",
                    );
                } catch {
                  setNotice("Upload failed. Try again.");
                } finally {
                  setUpload(false);
                }
              }}
            />
          </label>
          <output>{upload ? "Processing photo…" : notice}</output>
          <button
            type="button"
            onClick={() =>
              change((d) => (d.card.photo = "/images/portrait.webp"))
            }
          >
            Restore original portrait
          </button>
          <div className="swatches">
            {(["background", "foreground", "accent", "strap"] as const).map(
              (field) => (
                <label key={field}>
                  {field}
                  <input
                    type="color"
                    value={data.card[field]}
                    onChange={(e) =>
                      change((d) => (d.card[field] = e.target.value))
                    }
                  />
                </label>
              ),
            )}
          </div>
          {(["name", "title", "locationName"] as const).map((field) => (
            <label key={field}>
              {field === "locationName" ? "Location" : field}
              <input
                required
                maxLength={100}
                value={data.profile[field]}
                onChange={(e) =>
                  change((d) => (d.profile[field] = e.target.value))
                }
              />
            </label>
          ))}
          {(["email", "phone"] as const).map((field) => (
            <label key={field}>
              {field}
              <input
                type={field === "email" ? "email" : "tel"}
                required
                value={data.contact[field]}
                onChange={(e) =>
                  change((d) => (d.contact[field] = e.target.value))
                }
              />
            </label>
          ))}
          <label>
            About
            <textarea
              rows={6}
              value={data.about}
              onChange={(e) => change((d) => (d.about = e.target.value))}
            />
          </label>
        </details>
        <details>
          <summary>Skills, interests and typewriter</summary>
          {(["skills", "interests", "hero"] as const).map((field) => (
            <label key={field}>
              {field === "hero" ? "Typewriter roles" : field} (one per line)
              <textarea
                rows={5}
                value={data[field].join("\n")}
                onChange={(e) =>
                  change((d) => (d[field] = e.target.value.split("\n")))
                }
              />
            </label>
          ))}
          {data.skills.map(
            (skill, i) =>
              skill.trim() && (
                <label key={i}>
                  {skill} (%)
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={data.profile.levels?.[skill] ?? ""}
                    onChange={(e) =>
                      change((d) => {
                        const levels = (d.profile.levels ??= {});
                        if (e.target.value === "") delete levels[skill];
                        else levels[skill] = Number(e.target.value);
                      })
                    }
                  />
                </label>
              ),
          )}
        </details>
        <details>
          <summary>Social links</summary>
          {data.socials.map(([label, url], i) => (
            <div key={i}>
              <label>
                Network
                <input
                  value={label}
                  onChange={(e) =>
                    change((d) => (d.socials[i][0] = e.target.value))
                  }
                />
              </label>
              <label>
                HTTPS link
                <input
                  type="url"
                  value={url}
                  onChange={(e) =>
                    change((d) => (d.socials[i][1] = e.target.value))
                  }
                />
              </label>
              <button
                type="button"
                onClick={() => change((d) => d.socials.splice(i, 1))}
              >
                Remove link
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => change((d) => d.socials.push(["", ""]))}
          >
            Add link
          </button>
        </details>
        {(["education", "experience"] as const).map((field) => (
          <details key={field}>
            <summary>{field}</summary>
            {data[field].map((item, i) => (
              <div key={i}>
                <label>
                  Title
                  <input
                    value={item.title}
                    onChange={(e) =>
                      change((d) => (d[field][i].title = e.target.value))
                    }
                  />
                </label>
                <label>
                  Dates
                  <input
                    value={item.date}
                    onChange={(e) =>
                      change((d) => (d[field][i].date = e.target.value))
                    }
                  />
                </label>
                <label>
                  Details (one paragraph per line)
                  <textarea
                    rows={5}
                    value={item.lines.join("\n")}
                    onChange={(e) =>
                      change(
                        (d) => (d[field][i].lines = e.target.value.split("\n")),
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  onClick={() => change((d) => d[field].splice(i, 1))}
                >
                  Remove entry
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                change((d) => d[field].push({ title: "", date: "", lines: [] }))
              }
            >
              Add entry
            </button>
          </details>
        ))}
      </fieldset>
      <div className="publish">
        <button disabled={pending || upload}>
          {pending ? "Saving…" : "Publish changes"}
        </button>
        <output>{status}</output>
      </div>
    </form>
  );
}
