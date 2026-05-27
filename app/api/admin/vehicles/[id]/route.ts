import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { vehicleInputSchema } from "@/lib/zod/admin";
import { revalidatePublicVehicle } from "@/lib/revalidate";

async function guard() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return null;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
  const v = await prisma.vehicle.findUnique({
    where: { id },
    include: { images: { orderBy: { order: "asc" } }, categories: true },
  });
  if (!v) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({
    ...v,
    price: v.price.toString(),
    priceRent: v.priceRent ? v.priceRent.toString() : null,
    categoryIds: v.categories.map((c) => c.categoryId),
  });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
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
    const updated = await prisma.$transaction(async (tx) => {
      await tx.vehicleCategory.deleteMany({ where: { vehicleId: id } });
      await tx.vehicleImage.deleteMany({ where: { vehicleId: id } });
      return tx.vehicle.update({
        where: { id },
        data: {
          ...data,
          priceRent: data.priceRent ?? null,
          categories: { create: categoryIds.map((cid) => ({ categoryId: cid })) },
          images: { create: images.map((img, i) => ({ ...img, order: i })) },
        },
      });
    });
    revalidatePublicVehicle(updated.slug);
    return NextResponse.json({ ok: true });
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

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await guard();
  if (u) return u;
  const { id } = await params;
  // Soft delete
  const updated = await prisma.vehicle.update({
    where: { id },
    data: { active: false },
  });
  revalidatePublicVehicle(updated.slug);
  return NextResponse.json({ ok: true });
}
