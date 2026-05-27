"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

const STATUS_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "new", label: "Chưa liên hệ" },
  { value: "contacted", label: "Đã liên hệ" },
  { value: "closed", label: "Đã đóng" },
];

const STATUS_LABEL: Record<string, string> = {
  new: "Chưa liên hệ",
  contacted: "Đã liên hệ",
  closed: "Đã đóng",
};

type Item = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  vehicleName: string | null;
  source: string;
  status: string;
  createdAt: Date;
};

export default function LeadsTable({
  items,
  total,
  page,
  pageSize,
  status,
  q,
}: {
  items: Item[];
  total: number;
  page: number;
  pageSize: number;
  status: string;
  q: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    router.push(`/admin/leads?${next.toString()}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <select
          className="input max-w-[200px]"
          value={status}
          onChange={(e) => setParam("status", e.target.value)}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <input
          className="input max-w-[260px]"
          placeholder="Tìm theo tên / SĐT / email"
          defaultValue={q}
          onKeyDown={(e) => {
            if (e.key === "Enter") setParam("q", (e.target as HTMLInputElement).value);
          }}
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-soft text-left text-xs uppercase text-ink-mute">
            <tr>
              <th className="p-3">Ngày</th>
              <th className="p-3">Tên</th>
              <th className="p-3">SĐT</th>
              <th className="p-3">Xe</th>
              <th className="p-3">Nguồn</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((l) => (
              <tr key={l.id}>
                <td className="p-3 text-xs text-ink-mute">
                  {new Date(l.createdAt).toLocaleDateString("vi-VN")}
                </td>
                <td className="p-3 font-medium">{l.name}</td>
                <td className="p-3">{l.phone}</td>
                <td className="p-3 text-ink-mute">{l.vehicleName ?? "—"}</td>
                <td className="p-3 text-xs">
                  {l.source === "test-drive" ? "Lái thử" : "Liên hệ"}
                </td>
                <td className="p-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      l.status === "new"
                        ? "bg-amber-100 text-amber-700"
                        : l.status === "contacted"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {STATUS_LABEL[l.status] ?? l.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <Link href={`/admin/leads/${l.id}`} className="text-brand-600 hover:underline">
                    Chi tiết
                  </Link>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-ink-mute">
                  Không có leads.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-ink-mute">
          <div>
            Trang {page} / {totalPages} — {total} leads
          </div>
          <div className="flex gap-2">
            <button
              className="btn-ghost"
              disabled={page <= 1}
              onClick={() => {
                const next = new URLSearchParams(params.toString());
                next.set("page", String(page - 1));
                router.push(`/admin/leads?${next.toString()}`);
              }}
            >
              Trước
            </button>
            <button
              className="btn-ghost"
              disabled={page >= totalPages}
              onClick={() => {
                const next = new URLSearchParams(params.toString());
                next.set("page", String(page + 1));
                router.push(`/admin/leads?${next.toString()}`);
              }}
            >
              Sau
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
