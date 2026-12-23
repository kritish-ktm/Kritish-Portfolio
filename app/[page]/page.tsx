import SubmissionForm from "../submission-form";
import Posts from "../posts";
import { notFound } from "next/navigation";
import Showcase from "../showcase";
import Link from "next/link";
import { pages } from "../content";
import { site } from "../database";
import type { Site } from "../site";
import { Portrait, Socials } from "../ui";

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props) {
  const { page } = await params;
  return { title: pages.find((p) => p.toLowerCase() === page) };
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

function About({ data }: { data: Site }) {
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
        <Portrait name={name} src={data.card.photo} />
        <div>
          <h2>{name}</h2>
          {about.split("\n").map((line, i) => (
            <p key={i}>{line}</p>
          ))}
          <a href={"mailto:" + email}>{email}</a>
          <h2>Skills</h2>
          <ul className="tags">
            {skills.map((s) => (
              <li key={s}>
                {s}
                {typeof data.profile.levels?.[s] === "number" && (
                  <>
                    <span> {data.profile.levels[s]}%</span>
                    <div className="barTrack">
                      <div style={{ width: data.profile.levels[s] + "%" }} />
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <h2>Interests</h2>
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
      <h2>{name}</h2>
      <p>
        {locationName} · <a href={"mailto:" + email}>{email}</a>
      </p>
      <div className="columns">
        {["Education", "Work experience"].map((heading, i) => (
          <section key={heading}>
            <h2>{heading}</h2>
            {(i ? data.experience : data.education).map(
              ({ title, date, lines }) => (
                <article key={title}>
                  <h3>{title}</h3>
                  <time>{date}</time>
                  {lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </article>
              ),
            )}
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
    <>
      <h2>{locationName}</h2>
      <p>
        <a href={"tel:" + phone.replace(/[^+0-9]/g, "")}>{phone}</a>
      </p>
      <p>
        <a href={"mailto:" + email}>{email}</a>
      </p>
      <Socials socials={data.socials} />
    </>
  );
}
export default async function Page({ params }: Props) {
  const { page } = await params;
  const title = pages.slice(1).find((p) => p.toLowerCase() === page);
  if (!title) notFound();
  const data = await site();
  return (
    <div className="wrap section">
      <h1>{title}</h1>
      <p className="crumb">
        <Link href="/">Home</Link> / {title}
      </p>
      {page === "about" ? (
        <About data={data} />
      ) : page === "resume" ? (
        <Resume data={data} />
      ) : page === "contact" ? (
        <>
          <Contact data={data} />
          <SubmissionForm />
        </>
      ) : page === "blog" ? (
        <Posts />
      ) : (
        <Showcase />
      )}
    </div>
  );
}
