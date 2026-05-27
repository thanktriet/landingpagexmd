import { describe, it, expect } from "vitest";
import { leadInputSchema } from "@/lib/zod/leads";

describe("leadInputSchema", () => {
  it("chấp nhận số điện thoại VN bắt đầu bằng 0", () => {
    const r = leadInputSchema.safeParse({
      name: "Nguyen Van A",
      phone: "0907697036",
      source: "contact",
    });
    expect(r.success).toBe(true);
  });

  it("chấp nhận số bắt đầu bằng +84", () => {
    const r = leadInputSchema.safeParse({
      name: "Nguyen B",
      phone: "+84907697036",
    });
    expect(r.success).toBe(true);
  });

  it("từ chối số sai format", () => {
    const r = leadInputSchema.safeParse({ name: "Ten", phone: "abc" });
    expect(r.success).toBe(false);
  });

  it("từ chối tên quá ngắn", () => {
    const r = leadInputSchema.safeParse({ name: "A", phone: "0907697036" });
    expect(r.success).toBe(false);
  });

  it("source mặc định = contact", () => {
    const r = leadInputSchema.safeParse({ name: "ABC", phone: "0907697036" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.source).toBe("contact");
  });

  it("email rỗng được chấp nhận", () => {
    const r = leadInputSchema.safeParse({
      name: "ABC",
      phone: "0907697036",
      email: "",
    });
    expect(r.success).toBe(true);
  });
});
