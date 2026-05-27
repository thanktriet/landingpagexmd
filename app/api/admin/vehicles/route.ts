import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { vehicleInputSchema } from "@/lib/zod/admin";
import { revalidatePublicVehicle } from "@/lib/revalidate";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const cat = searchParams.get("cat") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const pageSize = 20;

  const where = {
    ...(q ? { OR: [{ name: { contains: q } }, { slug: { contains: q } }] } : {}),
    ...(cat ? { categories: { some: { category: { slug: cat } } } } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.vehicle.findMany({
      where,
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { categories: true },
    }),
    prisma.vehicle.count({ where }),
  ]);
  return NextResponse.json({
    items: items.map(serializeVehicle),
    total,
    page,
    pageSize,
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = vehicleInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu không hợp lệ", fields: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const { categoryIds, images, ...data } = parsed.data;

  try {
    const created = await prisma.vehicle.create({
      data: {
        ...data,
        priceRent: data.priceRent ?? null,
        categories: { create: categoryIds.map((id) => ({ categoryId: id })) },
        images: { create: images.map((img, i) => ({ ...img, order: i })) },
      },
    });
    revalidatePublicVehicle(created.slug);
    return NextResponse.json({ id: created.id });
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

export function serializeVehicle(v: {
  id: string;
  slug: string;
  name: string;
  price: bigint;
  priceRent: bigint | null;
  rangeKm: number;
  topSpeed: number;
  battery: string;
  thumbnail: string;
  active: boolean;
  order: number;
}) {
  return {
    ...v,
    price: v.price.toString(),
    priceRent: v.priceRent ? v.priceRent.toString() : null,
  };
}
