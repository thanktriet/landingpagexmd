import Link from "next/link";
import { prisma } from "@/lib/prisma";
import VehicleListActions from "@/components/admin/VehicleListActions";

export const dynamic = "force-dynamic";

async function loadVehicles() {
  try {
    return await prisma.vehicle.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: { categories: { include: { category: true } } },
    });
  } catch {
    return [];
  }
}

export default async function VehicleListPage() {
  const vehicles = await loadVehicles();
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Quản lý xe</h1>
        <Link href="/admin/xe/new" className="btn-primary">
          + Thêm xe
        </Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-soft text-left text-xs uppercase text-ink-mute">
            <tr>
              <th className="p-3">Tên</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Giá</th>
              <th className="p-3">Danh mục</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vehicles.map((v) => (
              <tr key={v.id}>
                <td className="p-3 font-medium">{v.name}</td>
                <td className="p-3 text-ink-mute">{v.slug}</td>
                <td className="p-3">{Number(v.price).toLocaleString("vi-VN")}đ</td>
                <td className="p-3 text-xs text-ink-mute">
                  {v.categories.map((c) => c.category.name).join(", ")}
                </td>
                <td className="p-3">
                  {v.active ? (
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">
                      Hiện
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                      Ẩn
                    </span>
                  )}
                </td>
                <td className="p-3 text-right">
                  <VehicleListActions id={v.id} active={v.active} />
                </td>
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-ink-mute">
                  Chưa có xe nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
