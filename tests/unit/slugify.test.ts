import { describe, it, expect } from "vitest";
import { slugify } from "@/lib/slugify";

describe("slugify", () => {
  it("chuyển tiếng Việt có dấu thành slug ASCII", () => {
    expect(slugify("Xe điện VinFast")).toBe("xe-dien-vinfast");
  });

  it("thay đ và Đ thành d", () => {
    expect(slugify("Đường phố")).toBe("duong-pho");
  });

  it("loại ký tự đặc biệt", () => {
    expect(slugify("Tiêu đề: bài viết!")).toBe("tieu-de-bai-viet");
  });

  it("gộp dấu cách thành một dấu gạch", () => {
    expect(slugify("a    b   c")).toBe("a-b-c");
  });
});
