import { prisma } from "@/lib/prisma";

export type VehicleListItem = {
  id: string;
  slug: string;
  name: string;
  price: bigint;
  priceRent: bigint | null;
  rangeKm: number;
  topSpeed: number;
  battery: string;
  thumbnail: string;
};

export async function getVehiclesByCategory(
  categorySlug: string,
  take = 8,
): Promise<VehicleListItem[]> {
  try {
    const rows = await prisma.vehicle.findMany({
      where: {
        active: true,
        categories: { some: { category: { slug: categorySlug } } },
      },
      orderBy: { order: "asc" },
      take,
      select: {
        id: true,
        slug: true,
        name: true,
        price: true,
        priceRent: true,
        rangeKm: true,
        topSpeed: true,
        battery: true,
        thumbnail: true,
      },
    });
    return rows;
  } catch {
    return [];
  }
}

export async function getAllVehicles(categorySlug?: string): Promise<VehicleListItem[]> {
  try {
    return await prisma.vehicle.findMany({
      where: {
        active: true,
        ...(categorySlug
          ? { categories: { some: { category: { slug: categorySlug } } } }
          : {}),
      },
      orderBy: { order: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        price: true,
        priceRent: true,
        rangeKm: true,
        topSpeed: true,
        battery: true,
        thumbnail: true,
      },
    });
  } catch {
    return [];
  }
}

export async function getVehicleBySlug(slug: string) {
  try {
    return await prisma.vehicle.findFirst({
      where: { slug, active: true },
      include: {
        images: { orderBy: { order: "asc" } },
        categories: { include: { category: true } },
      },
    });
  } catch {
    return null;
  }
}

export async function getRelatedVehicles(
  vehicleId: string,
  categoryIds: string[],
  take = 4,
): Promise<VehicleListItem[]> {
  if (categoryIds.length === 0) return [];
  try {
    return await prisma.vehicle.findMany({
      where: {
        active: true,
        id: { not: vehicleId },
        categories: { some: { categoryId: { in: categoryIds } } },
      },
      orderBy: { order: "asc" },
      take,
      select: {
        id: true,
        slug: true,
        name: true,
        price: true,
        priceRent: true,
        rangeKm: true,
        topSpeed: true,
        battery: true,
        thumbnail: true,
      },
    });
  } catch {
    return [];
  }
}

export async function getActiveBanners(position: string) {
  try {
    const now = new Date();
    return await prisma.banner.findMany({
      where: {
        position,
        active: true,
        AND: [
          { OR: [{ startAt: null }, { startAt: { lte: now } }] },
          { OR: [{ endAt: null }, { endAt: { gte: now } }] },
        ],
      },
      orderBy: { order: "asc" },
    });
  } catch {
    return [];
  }
}

export async function getPublishedPosts(take = 6) {
  try {
    return await prisma.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take,
    });
  } catch {
    return [];
  }
}

export async function getPostBySlug(slug: string) {
  try {
    return await prisma.post.findFirst({ where: { slug, published: true } });
  } catch {
    return null;
  }
}
