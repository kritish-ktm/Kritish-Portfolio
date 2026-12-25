import { z } from "zod";
const line = z
  .string()
  .trim()
  .min(1)
  .refine((v) => !/[\r\n]/.test(v));
const common = {
  name: line.max(80),
  message: z
    .string()
    .trim()
    .min(1)
    .max(3000)
    .refine((v) => (v.match(/https?:\/\//gi) ?? []).length < 4),
  website: z.literal(""),
};
export const submission = z.union([
  z
    .object({
      report: z
        .string()
        .max(512)
        .regex(/^\/(?!\/)[a-zA-Z0-9._%\/-]*$/),
      message: common.message,
      website: common.website,
      email: z.email().max(254).or(z.literal("")),
    })
    .transform((v) => ({ ...v, name: "Visitor", subject: "Problem report" })),
  z.object({ ...common, post: z.uuid() }),
  z.object({ ...common, subject: line.max(160), email: z.email().max(254) }),
]);
