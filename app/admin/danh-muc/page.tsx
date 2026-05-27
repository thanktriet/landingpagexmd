import { prisma } from "@/lib/prisma";
import CategoryManager from "@/components/admin/CategoryManager";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  let cats: { id: string; slug: string; name: string; order: number }[] = [];
  try {
    cats = await prisma.category.findMany({ orderBy: { order: "asc" } });
  } catch {
    cats = [];
  }
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Danh mục</h1>
      <CategoryManager initial={cats} />
    </div>
  );
}
