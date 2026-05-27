import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  current: z.string().min(1),
  next: z.string().min(8, "Mật khẩu mới tối thiểu 8 ký tự"),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu không hợp lệ", fields: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "Không tìm thấy user" }, { status: 404 });
  const ok = await bcrypt.compare(parsed.data.current, user.password);
  if (!ok) return NextResponse.json({ error: "Mật khẩu hiện tại không đúng" }, { status: 400 });
  const hash = await bcrypt.hash(parsed.data.next, 12);
  await prisma.user.update({ where: { id: user.id }, data: { password: hash } });
  return NextResponse.json({ ok: true });
}
