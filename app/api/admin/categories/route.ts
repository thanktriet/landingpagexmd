import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { categoryInputSchema } from "@/lib/zod/admin";
import { revalidatePublicHome } from "@/lib/revalidate";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const cats = await prisma.category.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json({ items: cats });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = categoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu không hợp lệ", fields: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  try {
    const c = await prisma.category.create({ data: parsed.data });
    revalidatePublicHome();
    return NextResponse.json({ id: c.id });
  } catch (e: unknown) {
    if (
      e &&
      typeof e === "object" &&
      "code" in e &&
      (e as { code: string }).code === "P2002"
    ) {
      return NextResponse.json({ error: "Slug đã tồn tại" }, { status: 409 });
    }
    throw e;
  }
}
