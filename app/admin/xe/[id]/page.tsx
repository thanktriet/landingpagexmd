import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import VehicleForm from "@/components/admin/VehicleForm";

export const dynamic = "force-dynamic";

export default async function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let vehicle;
  let categories;
  try {
    [vehicle, categories] = await Promise.all([
      prisma.vehicle.findUnique({
        where: { id },
        include: {
          images: { orderBy: { order: "asc" } },
          categories: true,
        },
      }),
      prisma.category.findMany({ orderBy: { order: "asc" } }),
    ]);
  } catch {
    notFound();
  }
  if (!vehicle) notFound();

  const initial = {
    id: vehicle.id,
    slug: vehicle.slug,
    name: vehicle.name,
    price: vehicle.price.toString(),
    priceRent: vehicle.priceRent ? vehicle.priceRent.toString() : "",
    rangeKm: vehicle.rangeKm,
    topSpeed: vehicle.topSpeed,
    battery: vehicle.battery,
    description: vehicle.description,
    thumbnail: vehicle.thumbnail,
    active: vehicle.active,
    order: vehicle.order,
    categoryIds: vehicle.categories.map((c) => c.categoryId),
    images: vehicle.images.map((im) => ({ url: im.url, alt: im.alt })),
  };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Sửa xe</h1>
      <VehicleForm initial={initial} categories={categories ?? []} />
    </div>
  );
}
