"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

type Cat = { id: string; slug: string; name: string; order: number };

export default function CategoryManager({ initial }: { initial: Cat[] }) {
  const router = useRouter();
  const [items, setItems] = useState<Cat[]>(initial);
  const [form, setForm] = useState({ slug: "", name: "", order: 0 });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast.error(err.error ?? "Lưu thất bại");
      return;
    }
    const { id } = await res.json();
    setItems([...items, { id, ...form }]);
    setForm({ slug: "", name: "", order: 0 });
    toast.success("Đã thêm danh mục");
    router.refresh();
  }

  async function patch(id: string, patch: Partial<Cat>) {
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) toast.error("Lưu thất bại");
    else router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Xoá danh mục này?")) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems(items.filter((c) => c.id !== id));
      toast.success("Đã xoá");
      router.refresh();
    } else toast.error("Xoá thất bại");
  }

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="card grid gap-3 p-4 md:grid-cols-4">
        <input
          className="input"
          placeholder="Slug (vd: hot-deal)"
          value={form.slug}
          onChange={(e) =>
            setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })
          }
          required
        />
        <input
          className="input"
          placeholder="Tên"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          className="input"
          type="number"
          placeholder="Thứ tự"
          value={form.order}
          onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
        />
        <button type="submit" className="btn-primary">
          Thêm
        </button>
      </form>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-soft text-left text-xs uppercase text-ink-mute">
            <tr>
              <th className="p-3">Slug</th>
              <th className="p-3">Tên</th>
              <th className="p-3">Thứ tự</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((c) => (
              <tr key={c.id}>
                <td className="p-3 text-ink-mute">{c.slug}</td>
                <td className="p-3">
                  <input
                    className="input"
                    defaultValue={c.name}
                    onBlur={(e) => e.target.value !== c.name && patch(c.id, { name: e.target.value })}
                  />
                </td>
                <td className="p-3 w-24">
                  <input
                    type="number"
                    className="input"
                    defaultValue={c.order}
                    onBlur={(e) =>
                      Number(e.target.value) !== c.order &&
                      patch(c.id, { order: Number(e.target.value) })
                    }
                  />
                </td>
                <td className="p-3 text-right">
                  <button onClick={() => remove(c.id)} aria-label="Xoá" className="text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-ink-mute">
                  Chưa có danh mục.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
