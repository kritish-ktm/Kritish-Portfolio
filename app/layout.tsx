import { origin } from "./origin";
import Circuit from "./circuit";
import Network from "./network";
import type { Metadata } from "next";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/raleway/latin-700.css";
import "@fontsource/roboto/latin-400.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./style.css";
import { Header } from "./ui";
import PublicOnly from "./public-only";
import Footer from "./footer";
import { name } from "./content";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  openGraph: { type: "website", siteName: name, images: ["/images/hero.webp"] },
  title: { default: name, template: "%s | " + name },
  description:
    "Kritish Upadhyaya’s portfolio, experience and writing on development, design and photography in Copenhagen.",
};
import { livePages } from "./page-data";
import { site } from "./database";
export const dynamic = "force-dynamic";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ socials, profile, contact }, pages] = await Promise.all([
    site(),
    livePages(),
  ]);
  const menu = pages.map(({ slug, title }) => ({ slug, title }));
  return (
    <html lang="en">
      <body>
        <Circuit pages={menu} />
        <Network />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <PublicOnly>
          <Header pages={menu} />
        </PublicOnly>
        <main id="main">{children}</main>
        <PublicOnly>
          <Footer
            hasContact={pages.some((p) => p.slug === "contact")}
            profile={profile}
            contact={contact}
            socials={socials}
          />
        </PublicOnly>
      </body>
    </html>
  );
}
