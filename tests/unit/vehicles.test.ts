import { describe, it, expect } from "vitest";
import { vehicleInputSchema } from "@/lib/zod/admin";

describe("vehicleInputSchema", () => {
  const base = {
    slug: "vinfast-feliz",
    name: "VinFast Feliz",
    price: "29900000",
    rangeKm: 156,
    topSpeed: 70,
    battery: "LFP 22Ah",
    description: "Xe điện",
    thumbnail: "/uploads/x.webp",
    categoryIds: [],
    images: [],
  };

  it("parse ổn với input đầy đủ", () => {
    const r = vehicleInputSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.price).toBe(29_900_000n);
    }
  });

  it("từ chối slug có ký tự lạ", () => {
    const r = vehicleInputSchema.safeParse({ ...base, slug: "Xe Mới" });
    expect(r.success).toBe(false);
  });

  it("từ chối giá có chữ", () => {
    const r = vehicleInputSchema.safeParse({ ...base, price: "abc" });
    expect(r.success).toBe(false);
  });

  it("chấp nhận priceRent null", () => {
    const r = vehicleInputSchema.safeParse({ ...base, priceRent: null });
    expect(r.success).toBe(true);
  });
});
