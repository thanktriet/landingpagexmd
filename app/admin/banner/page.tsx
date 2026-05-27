import { prisma } from "@/lib/prisma";
import Link from "next/link";
import BannerListActions from "@/components/admin/BannerListActions";

export const dynamic = "force-dynamic";

export default async function BannersPage() {
  let items: {
    id: string;
    title: string;
    image: string;
    position: string;
    active: boolean;
    order: number;
  }[] = [];
  try {
    items = await prisma.banner.findMany({
      orderBy: [{ position: "asc" }, { order: "asc" }],
    });
  } catch {
    items = [];
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Banner</h1>
        <Link href="/admin/banner/new" className="btn-primary">
          + Thêm banner
        </Link>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-soft text-left text-xs uppercase text-ink-mute">
            <tr>
              <th className="p-3">Tiêu đề</th>
              <th className="p-3">Vị trí</th>
              <th className="p-3">Thứ tự</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((b) => (
              <tr key={b.id}>
                <td className="p-3 font-medium">{b.title}</td>
                <td className="p-3">{b.position}</td>
                <td className="p-3">{b.order}</td>
                <td className="p-3">
                  {b.active ? (
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">Hiện</span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">Ẩn</span>
                  )}
                </td>
                <td className="p-3 text-right">
                  <BannerListActions id={b.id} />
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-ink-mute">
                  Chưa có banner.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
