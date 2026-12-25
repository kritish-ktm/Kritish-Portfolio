"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "./actions";
import styles from "./navigation.module.css";

const sections = [
  ["/admin", "Site editor", "sliders", "/"],
  ["/admin/pages", "Pages", "files", "/"],
  ["/admin/portfolio", "Portfolio", "grid", "/portfolio"],
  ["/admin/blog", "Blog", "journal-text", "/blog"],
  ["/admin/inbox", "Inbox", "inbox", "/contact"],
  ["/admin/devices", "Devices", "shield-lock", "/"],
] as const;

export default function AdminNavigation() {
  const path = usePathname();
  if (path === "/admin/login") return null;
  const current = sections.find(
    ([href]) =>
      path === href || (href !== "/admin" && path.startsWith(href + "/")),
  );
  return (
    <div className={styles.shell} id="top">
      <div className={styles.row}>
        <Link href="/admin" className={styles.brand} prefetch={false}>
          <i aria-hidden className="bi bi-shield-lock" /> KRITISH{" "}
          <span>Admin</span>
        </Link>
        <div className={styles.actions}>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={current?.[3] ?? "/"}
          >
            View site <i aria-hidden className="bi bi-arrow-up-right" />
          </a>
          <form action={logout}>
            <button>Sign out</button>
          </form>
        </div>
      </div>
      <div role="navigation" aria-label="Admin" className={styles.tabs}>
        {sections.map(([href, label, icon]) => (
          <Link
            key={href}
            href={href}
            prefetch={false}
            aria-current={
              current?.[0] === href
                ? path === href
                  ? "page"
                  : "location"
                : undefined
            }
          >
            <i aria-hidden className={"bi bi-" + icon} />
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
