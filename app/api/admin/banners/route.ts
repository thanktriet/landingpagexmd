import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { bannerInputSchema } from "@/lib/zod/admin";
import { revalidatePublicHome } from "@/lib/revalidate";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.banner.findMany({
    orderBy: [{ position: "asc" }, { order: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = bannerInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu không hợp lệ", fields: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const created = await prisma.banner.create({ data: parsed.data });
  revalidatePublicHome();
  return NextResponse.json({ id: created.id });
}
