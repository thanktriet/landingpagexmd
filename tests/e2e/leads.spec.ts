import { test, expect } from "@playwright/test";

test("API leads từ chối input thiếu trường", async ({ request }) => {
  const res = await request.post("/api/leads", {
    data: { name: "A" },
  });
  expect(res.status()).toBe(400);
});

test("API leads chặn rate-limit sau 5 request", async ({ request }) => {
  const payload = {
    name: "Test User",
    phone: "0987654321",
    message: "playwright spam test",
    source: "contact",
  };
  // 5 request đầu (DB có thể fail nhưng validation OK → trả 200/500/429)
  const codes: number[] = [];
  for (let i = 0; i < 6; i++) {
    const res = await request.post("/api/leads", { data: payload });
    codes.push(res.status());
  }
  // Trong 6 request, ít nhất request cuối phải là 429 (rate-limit) hoặc 500 (DB chưa sẵn).
  // Nếu DB OK toàn bộ: 5 lần đầu 200, lần 6 phải 429.
  expect(codes).toContain(429);
});
