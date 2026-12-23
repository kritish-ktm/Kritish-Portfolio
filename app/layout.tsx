import { origin } from "./origin";
import Circuit from "./circuit";
import Network from "./network";
import type { Metadata } from "next";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/raleway/latin-700.css";
import "@fontsource/roboto/latin-400.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./style.css";
import { Header, Socials } from "./ui";
import { name } from "./content";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  openGraph: { type: "website", siteName: name, images: ["/images/hero.webp"] },
  title: { default: name, template: "%s | " + name },
  description:
    "Kritish Upadhyaya’s portfolio, experience and writing on development, design and photography in Copenhagen.",
};
import { site } from "./database";
export const dynamic = "force-dynamic";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { socials, profile } = await site();
  return (
    <html lang="en">
      <body>
        <Circuit />
        <Network />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <footer>
          <Socials socials={socials} />
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <a href="#top" aria-label="Back to top">
            <i className="bi bi-arrow-up" />
          </a>
        </footer>
      </body>
    </html>
  );
}
