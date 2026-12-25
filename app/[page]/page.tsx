import "../profile.css";
import SubmissionForm from "../submission-form";
import Posts from "../posts";
import { notFound } from "next/navigation";
import Showcase from "../showcase";
import Link from "next/link";
import { livePage } from "../page-data";
import { site } from "../database";
import type { Site } from "../site";
import { Portrait, Socials } from "../ui";

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props) {
  const { page } = await params;
  return { title: (await livePage(page))?.title };
}
const interestIcons = new Map([
  ["web development", ["code-slash", "#ffbb2c"]],
  ["design", ["palette", "#5578ff"]],
  ["innovation", ["lightbulb", "#e80368"]],
  ["business growth", ["graph-up", "#cd7e25"]],
  ["photography", ["camera", "#e361ff"]],
  ["trekking", ["tree-fill", "#1d7708"]],
  ["paragliding", ["wind", "#ffffff"]],
]);

const skillIcons = new Map([
  ["web development", "code-slash"],
  ["javascript", "filetype-js"],
  ["react", "braces"],
  ["ui/ux design", "bezier2"],
  ["python", "filetype-py"],
]);
function About({ data, hasResume }: { data: Site; hasResume: boolean }) {
  const {
    profile: { name },
    contact: { email },
    skills,
    interests,
    about,
  } = data;
  return (
    <>
      <div className="bio">
        <div className="portraitFrame">
          <Portrait name={name} src={data.card.photo} />
        </div>
        <div className="introBio">
          <div className="eyebrow">
            <i aria-hidden className="bi bi-geo-alt" />
            {data.profile.locationName}
          </div>
          <h2>{name}</h2>
          <strong>{data.profile.title}</strong>
          {about
            .split("\n")
            .filter(Boolean)
            .map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          <div className="profileLinks">
            {hasResume && (
              <Link href="/resume">
                View resume <i className="bi bi-arrow-up-right" aria-hidden />
              </Link>
            )}
            <a href={"mailto:" + email}>
              <i className="bi bi-envelope" aria-hidden />
              {email}
            </a>
          </div>
        </div>
      </div>
      {skills.length > 0 && (
        <section>
          <h2 className="profileHeading">
            <i aria-hidden className="bi bi-terminal" /> Skills
          </h2>
          <ul className="skillGrid">
            {skills.map((s, i) => {
              const level = data.profile.levels?.[s];
              const icon = skillIcons.get(s.toLowerCase()) ?? "cpu";
              return (
                <li
                  key={s}
                  style={
                    { "--delay": (i % 5) * 70 + "ms" } as React.CSSProperties
                  }
                >
                  <i aria-hidden className={"bi bi-" + icon} />
                  <strong>{s}</strong>
                  {typeof level === "number" ? (
                    <>
                      <span>{level}%</span>
                      <div className="barTrack" aria-hidden>
                        <div style={{ width: level + "%" }} />
                      </div>
                    </>
                  ) : (
                    <div className="signalLine" aria-hidden />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <h2 className="profileHeading">
        <i className="bi bi-compass" aria-hidden />
        Interests
      </h2>
      <ul className="tags interests">
        {interests.map((s) => {
          const [icon, color] = interestIcons.get(s.trim().toLowerCase()) ?? [
            "stars",
            "var(--green)",
          ];
          return (
            <li key={s}>
              <i aria-hidden className={"bi bi-" + icon} style={{ color }} />
              {s}
            </li>
          );
        })}
      </ul>
    </>
  );
}
function Resume({ data }: { data: Site }) {
  const {
    profile: { name, locationName },
    contact: { email },
  } = data;
  return (
    <>
      <div className="resumeHead">
        <div>
          <h2>{name}</h2>
          <span>{data.profile.title}</span>
        </div>
        <div>
          <span>
            <i className="bi bi-geo-alt" aria-hidden /> {locationName}
          </span>
          <a href={"mailto:" + email}>{email}</a>
        </div>
      </div>
      <div className="columns">
        {["Education", "Work experience"].map((heading, i) => (
          <section key={heading}>
            <h2 className="profileHeading">
              <i
                aria-hidden
                className={i ? "bi bi-briefcase" : "bi bi-mortarboard"}
              />
              {heading}
            </h2>
            <div className="timeline">
              {(i ? data.experience : data.education).map(
                ({ title, date, lines }, index) => (
                  <article key={title + index}>
                    <span className="period">
                      <i className="bi bi-calendar3" aria-hidden />
                      {date}
                    </span>
                    <h3>{title}</h3>
                    {lines[0] && <p>{lines[0]}</p>}
                    {lines.length > 1 && (
                      <ul>
                        {lines.slice(1).map((line, j) => (
                          <li key={j}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ),
              )}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
function Contact({ data }: { data: Site }) {
  const {
    profile: { locationName },
    contact: { email, phone },
  } = data;
  return (
    <section className="contactInfo">
      <div className="eyebrow">
        <i aria-hidden className="bi bi-geo-alt" />
        {locationName}
      </div>
      <h2>
        Get in touch<span aria-hidden>.</span>
      </h2>
      <a href={"mailto:" + email}>
        <i aria-hidden className="bi bi-envelope" />
        {email}
      </a>
      <a href={"tel:" + phone.replace(/[^+0-9]/g, "")}>
        <i aria-hidden className="bi bi-telephone" />
        {phone}
      </a>
      <Socials socials={data.socials} />
    </section>
  );
}
export default async function Page({ params }: Props) {
  const { page } = await params;
  const entry = await livePage(page);
  if (!entry || page === "index") notFound();
  const { title, body } = entry;
  const data = await site();
  return (
    <div className="wrap section profilePage">
      <h1>{title}</h1>
      <p className="crumb">
        {(await livePage("index")) && (
          <>
            <Link href="/">{(await livePage("index"))?.title}</Link> /{" "}
          </>
        )}
        {title}
      </p>
      {body && <p className="pageCopy">{body}</p>}
      {page === "about" ? (
        <About data={data} hasResume={!!(await livePage("resume"))} />
      ) : page === "resume" ? (
        <Resume data={data} />
      ) : page === "contact" ? (
        <div className="contactLayout">
          <Contact data={data} />
          <SubmissionForm />
        </div>
      ) : page === "blog" ? (
        <Posts />
      ) : page === "portfolio" ? (
        <Showcase hasBlog={!!(await livePage("blog"))} />
      ) : null}
    </div>
  );
}
