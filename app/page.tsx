import Radar from "./radar";
import Link from "next/link";
import { Badge, Typewriter, Socials } from "./ui";
import { site } from "./database";
export default async function Home() {
  const { profile, socials, hero, card } = await site();
  return (
    <section className="hero">
      <div className="wrap stage">
        <Radar />
        <Badge card={card} profile={profile} socials={socials} />
        <div className="intro">
          <h1>
            Hello<span aria-hidden>.</span>
            <span className="sr"> from {profile.name}</span>
          </h1>
          <Typewriter roles={hero} key={hero.join("|")} />
          <Socials socials={socials} />
          <div className="introActions">
            <Link href="/about">
              About me <i aria-hidden className="bi bi-arrow-up-right" />
            </Link>
            <Link href="/resume">
              Resume <i aria-hidden className="bi bi-file-earmark-text" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
