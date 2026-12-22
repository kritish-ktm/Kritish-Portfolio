import { origin } from "./origin";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/media/"] },
    sitemap: origin + "/sitemap.xml",
  };
}
