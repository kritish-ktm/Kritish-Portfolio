import Radar from "./radar";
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
          <h1>Hello</h1>
          <Typewriter roles={hero} key={hero.join("|")} />
          <Socials socials={socials} />
        </div>
      </div>
    </section>
  );
}
