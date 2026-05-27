import { describe, it, expect, beforeEach } from "vitest";
import { checkRateLimit, _resetRateLimit } from "@/lib/ratelimit";

describe("checkRateLimit", () => {
  beforeEach(() => _resetRateLimit());

  it("cho phép request dưới giới hạn", () => {
    const r1 = checkRateLimit("ip", 3, 60_000, 1000);
    const r2 = checkRateLimit("ip", 3, 60_000, 2000);
    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
  });

  it("chặn request thứ N+1 trong cùng cửa sổ", () => {
    checkRateLimit("ip", 2, 60_000, 1000);
    checkRateLimit("ip", 2, 60_000, 2000);
    const r3 = checkRateLimit("ip", 2, 60_000, 3000);
    expect(r3.allowed).toBe(false);
    expect(r3.retryAfterMs).toBeGreaterThan(0);
  });

  it("cho phép lại sau khi cửa sổ trôi qua", () => {
    checkRateLimit("ip", 2, 1_000, 1000);
    checkRateLimit("ip", 2, 1_000, 1500);
    const after = checkRateLimit("ip", 2, 1_000, 3000);
    expect(after.allowed).toBe(true);
  });

  it("các IP khác nhau không ảnh hưởng nhau", () => {
    checkRateLimit("a", 1, 60_000, 1000);
    const b = checkRateLimit("b", 1, 60_000, 1500);
    expect(b.allowed).toBe(true);
  });
});
