import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";
import { auth } from "@/auth";
import { logger } from "@/lib/logger";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

function uploadDir(): string {
  return process.env.UPLOAD_DIR ?? path.join(process.cwd(), "public", "uploads");
}

function publicBase(): string {
  return process.env.PUBLIC_UPLOAD_BASE ?? "/uploads";
}

function rand(n: number): string {
  return Math.random().toString(36).slice(2, 2 + n);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const files = form.getAll("file").filter((f): f is File => f instanceof File);
  if (files.length === 0) {
    return NextResponse.json({ error: "Không có file" }, { status: 400 });
  }

  const results: { url: string; thumb?: string }[] = [];
  const now = new Date();
  const yyyy = String(now.getFullYear());
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dirAbs = path.join(uploadDir(), yyyy, mm);
  await fs.mkdir(dirAbs, { recursive: true });

  for (const file of files) {
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: `File ${file.name} quá lớn (>5MB)` }, { status: 400 });
    }
    if (!ALLOWED.has(file.type)) {
      return NextResponse.json({ error: `File ${file.name} không hỗ trợ định dạng` }, { status: 400 });
    }
    const buf = Buffer.from(await file.arrayBuffer());
    const base = `${Date.now()}-${rand(6)}`;
    const fileName = `${base}.webp`;
    const thumbName = `${base}-thumb.webp`;

    try {
      await sharp(buf)
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(path.join(dirAbs, fileName));
      await sharp(buf)
        .rotate()
        .resize({ width: 480, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(path.join(dirAbs, thumbName));
    } catch (err) {
      logger.error({ err }, "Upload sharp lỗi");
      return NextResponse.json({ error: "Không xử lý được ảnh" }, { status: 500 });
    }

    results.push({
      url: `${publicBase()}/${yyyy}/${mm}/${fileName}`,
      thumb: `${publicBase()}/${yyyy}/${mm}/${thumbName}`,
    });
  }

  return NextResponse.json({ files: results });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const p = searchParams.get("path");
  if (!p || !p.startsWith(publicBase() + "/")) {
    return NextResponse.json({ error: "Path không hợp lệ" }, { status: 400 });
  }
  const rel = p.slice(publicBase().length + 1);
  // Chỉ cho xoá trong UPLOAD_DIR, chống path traversal
  const abs = path.join(uploadDir(), rel);
  if (!abs.startsWith(uploadDir())) {
    return NextResponse.json({ error: "Path không hợp lệ" }, { status: 400 });
  }
  try {
    await fs.unlink(abs);
  } catch {
    // ignore
  }
  return NextResponse.json({ ok: true });
}
