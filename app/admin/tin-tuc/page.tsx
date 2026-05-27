import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PostListActions from "@/components/admin/PostListActions";

export const dynamic = "force-dynamic";

export default async function PostsAdminPage() {
  let items: { id: string; title: string; slug: string; published: boolean; createdAt: Date }[] =
    [];
  try {
    items = await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, slug: true, published: true, createdAt: true },
    });
  } catch {
    items = [];
  }
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tin tức</h1>
        <Link href="/admin/tin-tuc/new" className="btn-primary">
          + Bài viết mới
        </Link>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-soft text-left text-xs uppercase text-ink-mute">
            <tr>
              <th className="p-3">Tiêu đề</th>
              <th className="p-3">Slug</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3">Tạo</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((p) => (
              <tr key={p.id}>
                <td className="p-3 font-medium">{p.title}</td>
                <td className="p-3 text-ink-mute">{p.slug}</td>
                <td className="p-3">
                  {p.published ? (
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">
                      Đã đăng
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                      Nháp
                    </span>
                  )}
                </td>
                <td className="p-3 text-xs text-ink-mute">
                  {new Date(p.createdAt).toLocaleDateString("vi-VN")}
                </td>
                <td className="p-3 text-right">
                  <PostListActions id={p.id} />
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-ink-mute">
                  Chưa có bài viết.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
