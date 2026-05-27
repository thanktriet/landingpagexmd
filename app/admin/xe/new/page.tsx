import { prisma } from "@/lib/prisma";
import VehicleForm from "@/components/admin/VehicleForm";

export const dynamic = "force-dynamic";

async function loadCategories() {
  try {
    return await prisma.category.findMany({ orderBy: { order: "asc" } });
  } catch {
    return [];
  }
}

export default async function NewVehiclePage() {
  const categories = await loadCategories();
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Thêm xe mới</h1>
      <VehicleForm categories={categories} />
    </div>
  );
}
