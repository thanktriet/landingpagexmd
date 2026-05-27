import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { bannerInputSchema } from "@/lib/zod/admin";
import { revalidatePublicHome } from "@/lib/revalidate";

async function guard() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return null;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
  const b = await prisma.banner.findUnique({ where: { id } });
  if (!b) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(b);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
  const body = await req.json();
  const parsed = bannerInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  await prisma.banner.update({ where: { id }, data: parsed.data });
  revalidatePublicHome();
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
  await prisma.banner.delete({ where: { id } });
  revalidatePublicHome();
  return NextResponse.json({ ok: true });
}
