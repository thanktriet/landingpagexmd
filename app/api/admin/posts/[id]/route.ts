import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { postInputSchema } from "@/lib/zod/admin";
import { revalidatePublicPost } from "@/lib/revalidate";

async function guard() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return null;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
  const p = await prisma.post.findUnique({ where: { id } });
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(p);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
  const body = await req.json();
  const parsed = postInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const cur = await prisma.post.findUnique({ where: { id }, select: { published: true } });
  const becomingPublished = parsed.data.published === true && cur?.published === false;

  const updated = await prisma.post.update({
    where: { id },
    data: {
      ...parsed.data,
      ...(becomingPublished ? { publishedAt: new Date() } : {}),
    },
  });
  revalidatePublicPost(updated.slug);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
  const p = await prisma.post.findUnique({ where: { id }, select: { slug: true } });
  await prisma.post.delete({ where: { id } });
  if (p) revalidatePublicPost(p.slug);
  return NextResponse.json({ ok: true });
}
