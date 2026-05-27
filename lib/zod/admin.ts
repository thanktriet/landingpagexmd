import { z } from "zod";

const bigIntCoerce = z
  .union([z.string(), z.number(), z.bigint()])
  .transform((v, ctx) => {
    if (typeof v === "bigint") return v;
    const n = typeof v === "string" ? v.replace(/[,\s]/g, "") : String(v);
    if (!/^\d+$/.test(n)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Giá phải là số nguyên không âm" });
      return z.NEVER;
    }
    return BigInt(n);
  });

export const vehicleInputSchema = z.object({
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/, "Slug chỉ gồm a-z, 0-9, -"),
  name: z.string().trim().min(2).max(120),
  price: bigIntCoerce,
  priceRent: bigIntCoerce.nullable().optional(),
  rangeKm: z.coerce.number().int().nonnegative().max(2000),
  topSpeed: z.coerce.number().int().nonnegative().max(300),
  battery: z.string().trim().max(80),
  description: z.string().trim().max(5000),
  thumbnail: z.string().min(1),
  active: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
  categoryIds: z.array(z.string()).default([]),
  images: z
    .array(z.object({ url: z.string().min(1), alt: z.string().default("") }))
    .default([]),
});

export type VehicleInput = z.infer<typeof vehicleInputSchema>;

export const categoryInputSchema = z.object({
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(1).max(80),
  order: z.coerce.number().int().default(0),
});

export const bannerInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  image: z.string().min(1),
  imageMobile: z.string().nullable().optional(),
  ctaText: z.string().nullable().optional(),
  ctaUrl: z.string().nullable().optional(),
  position: z.enum(["hero", "promo"]),
  active: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
  startAt: z.coerce.date().nullable().optional(),
  endAt: z.coerce.date().nullable().optional(),
});

export const postInputSchema = z.object({
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(200),
  excerpt: z.string().trim().max(500),
  content: z.string().min(1),
  thumbnail: z.string().min(1),
  published: z.boolean().default(false),
});
