import sharp from "sharp";
import { mkdir } from "node:fs/promises";
await mkdir("public/images", { recursive: true });
for (const [file, out, width] of [
  ["hero-bg-1.jpg", "hero", 1920],
  ["pp.jpeg", "portrait", 780],
]) {
  const mark = Buffer.from(
    `<svg width="230" height="46" xmlns="http://www.w3.org/2000/svg"><text x="12" y="29" font-family="Arial" font-size="18" fill="#fff" stroke="#111" stroke-width=".45" opacity=".58">© Kritish Upadhyaya</text></svg>`,
  );
  await sharp(file)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .composite([{ input: mark, gravity: "southeast" }])
    .webp({ quality: 83 })
    .toFile("public/images/" + out + ".webp");
}
