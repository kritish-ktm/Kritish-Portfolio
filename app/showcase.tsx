import type { CSSProperties } from "react";
import { projects } from "./project-data";
import { imageUrl } from "./projects";
export default async function Showcase({
  hasBlog = true,
}: {
  hasBlog?: boolean;
}) {
  const { items, design } = await projects();
  if (!items.length)
    return (
      <section className="emptyProjects">
        <i aria-hidden className="bi bi-folder2-open" />
        <h2>No published projects yet</h2>
        {hasBlog && <a href="/blog">Read the blog ↗</a>}
      </section>
    );
  return (
    <div
      className="showcase"
      style={
        {
          "--accent": design.accent,
          "--columns": design.columns,
        } as CSSProperties
      }
    >
      {[true, false].map((flag) => {
        const group = items.filter((item) => item.featured === flag);
        return group.length ? (
          <section key={String(flag)}>
            <h2>{flag ? design.featured : design.heading}</h2>
            <div className={design.layout}>
              {group.map((item) => (
                <article key={item.id}>
                  {item.screenshot &&
                    (item.live_url ? (
                      <a
                        href={item.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          loading="lazy"
                          src={imageUrl(item.screenshot)}
                          alt={"Open " + item.title}
                        />
                      </a>
                    ) : (
                      <img
                        loading="lazy"
                        src={imageUrl(item.screenshot)}
                        alt={item.title}
                      />
                    ))}
                  <div>
                    <small>{item.category}</small>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    {item.tools.length > 0 && (
                      <ul className="projectTools">
                        {item.tools.map((tool, index) => (
                          <li key={index}>{tool}</li>
                        ))}
                      </ul>
                    )}
                    {item.live_url && (
                      <a
                        href={item.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live project ↗
                      </a>
                    )}
                    {item.github_url && <a href={item.github_url}>GitHub ↗</a>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null;
      })}
    </div>
  );
}
