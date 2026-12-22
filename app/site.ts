import { z } from "zod";
import {
  name,
  email,
  locationName,
  roles,
  skills,
  interests,
  socials,
} from "./content";
import entries from "./resume.json";
const short = z.string().trim().min(1).max(100);
const list = z.array(short).max(50);
const timeline = z
  .array(
    z.object({
      title: short,
      date: short,
      lines: z.array(z.string().trim().min(1).max(1500)).max(25),
    }),
  )
  .max(40);
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const cardDefaults = {
  background: "#111111",
  foreground: "#fafafa",
  accent: "#18d26e",
  strap: "#25d97d",
  photo: "/images/portrait.webp",
};
export const schema = z.object({
  card: z.object({
    background: color,
    foreground: color,
    accent: color,
    strap: color,
    photo: z.union([
      z.literal("/images/portrait.webp"),
      z.string().regex(/^\/media\/blog\/[0-9a-f-]{36}\.webp$/),
    ]),
  }),
  profile: z.object({
    name: short,
    title: short,
    locationName: short,
    levels: z.record(z.string(), z.number().int().min(0).max(100)).optional(),
  }),
  contact: z.object({
    email: z.email(),
    phone: z.string().regex(/^\+?[\d ()-]{6,24}$/),
  }),
  about: z.string().trim().max(6000),
  skills: list,
  interests: list,
  hero: list.min(1),
  socials: z
    .array(z.tuple([short, z.url({ protocol: /^https$/ }).max(500)]))
    .max(12),
  education: timeline,
  experience: timeline,
});
export type Site = z.infer<typeof schema>;
export const initial: Site = {
  card: cardDefaults,
  profile: { name, title: "Computer Science Student", locationName },
  contact: { email, phone: "+45 9168 2540" },
  about:
    "I’m from Kathmandu, Nepal, and live in Copenhagen, Denmark. I’m studying computer science at Niels Brock Copenhagen Business College, focusing on web development and cyber security.\n\nI enjoy managing projects, solving technical problems and creating digital experiences.",
  skills,
  interests,
  hero: roles,
  socials: socials.map(([label, url]) => [label, url]),
  education: entries.slice(0, 4),
  experience: entries.slice(4),
};
