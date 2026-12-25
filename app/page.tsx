import { redirect } from "next/navigation";
import { livePages, livePage } from "./page-data";
import { pageUrl } from "./page-model";
export async function generateMetadata() {
  return { title: (await livePage("index"))?.title };
}
import Radar from "./radar";
import Link from "next/link";
import { Badge, Typewriter, Socials } from "./ui";
import { site } from "./database";
export default async function Home() {
  const pages = await livePages();
  const home = await livePage("index");
  if (!home) {
    if (!pages.length)
      return (
        <div className="wrap section">
          <h1>Site temporarily offline</h1>
        </div>
      );
    redirect(pageUrl(pages[0].slug));
  }
  const about = await livePage("about"),
    resume = await livePage("resume");
  const { profile, socials, hero, card } = await site();
  return (
    <section className="hero">
      <div className="wrap stage">
        <Radar />
        <Badge card={card} profile={profile} socials={socials} />
        <div className="intro">
          <h1>
            {home.title === "Home" ? "Hello" : home.title}
            <span aria-hidden>.</span>
            <span className="sr"> from {profile.name}</span>
          </h1>
          {home.body && <p className="pageCopy">{home.body}</p>}
          <Typewriter roles={hero} key={hero.join("|")} />
          <Socials socials={socials} />
          <div className="introActions">
            {about && (
              <Link href="/about">
                {about.title === "About" ? "About me" : about.title}{" "}
                <i aria-hidden className="bi bi-arrow-up-right" />
              </Link>
            )}
            {resume && (
              <Link href="/resume">
                {resume.title}{" "}
                <i aria-hidden className="bi bi-file-earmark-text" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
