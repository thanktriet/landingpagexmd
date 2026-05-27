import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePublicVehicle } from "@/lib/revalidate";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const cur = await prisma.vehicle.findUnique({ where: { id }, select: { active: true, slug: true } });
  if (!cur) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.vehicle.update({ where: { id }, data: { active: !cur.active } });
  revalidatePublicVehicle(cur.slug);
  return NextResponse.json({ ok: true });
}
