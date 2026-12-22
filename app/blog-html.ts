import sanitize from "sanitize-html";
import { picture } from "./blog-model";
export function clean(html: string) {
  const images = new Set<string>();
  const safe = sanitize(html, {
    allowedTags: [
      "p",
      "br",
      "strong",
      "em",
      "s",
      "u",
      "code",
      "pre",
      "h2",
      "h3",
      "ul",
      "ol",
      "li",
      "blockquote",
      "hr",
      "a",
      "img",
    ],
    allowedAttributes: { a: ["href", "rel"], img: ["src", "alt", "loading"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      a: (_tag, { href }) => ({
        tagName: "a",
        attribs: { href: href || "", rel: "noopener noreferrer" },
      }),
      img: (_tag, { src, alt }) => ({
        tagName: "img",
        attribs: { src: src || "", alt: alt || "", loading: "lazy" },
      }),
    },
    exclusiveFilter(frame) {
      if (frame.tag !== "img") return false;
      const path = frame.attribs.src;
      if (!picture.test(path)) return true;
      images.add(path.slice("/media/".length));
      return false;
    },
  });
  return { html: safe, images: [...images] };
}
