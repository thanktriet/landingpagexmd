import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { categoryInputSchema } from "@/lib/zod/admin";
import { revalidatePublicHome } from "@/lib/revalidate";

async function guard() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return null;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
  const body = await req.json();
  const parsed = categoryInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  await prisma.category.update({ where: { id }, data: parsed.data });
  revalidatePublicHome();
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
  await prisma.category.delete({ where: { id } });
  revalidatePublicHome();
  return NextResponse.json({ ok: true });
}
