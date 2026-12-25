import Link from "next/link";
import Report from "./report";
import type { Site } from "./site";
import { Socials } from "./ui";
import styles from "./footer.module.css";

export default function Footer({
  hasContact,
  profile,
  contact,
  socials,
}: Pick<Site, "profile" | "contact" | "socials"> & { hasContact: boolean }) {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.main}>
          <div>
            <div className={styles.location}>
              <i className="bi bi-geo-alt" aria-hidden />
              {profile.locationName}
            </div>
            {hasContact && (
              <Link href="/contact" className={styles.invite}>
                Let’s connect
                <i className="bi bi-arrow-up-right" aria-hidden />
              </Link>
            )}
          </div>
          <div className={styles.links}>
            <a className={styles.email} href={"mailto:" + contact.email}>
              {contact.email}
            </a>
            <Socials socials={socials} />
          </div>
        </div>
        <div className={styles.base}>
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <Report />
          <a href="#top">
            Back to top <i aria-hidden className="bi bi-arrow-up" />
          </a>
        </div>
      </div>
    </footer>
  );
}
