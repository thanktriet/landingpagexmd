"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function VehicleListActions({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();

  async function toggleActive() {
    const res = await fetch(`/api/admin/vehicles/${id}/toggle`, { method: "POST" });
    if (res.ok) {
      toast.success(active ? "Đã ẩn xe" : "Đã hiện xe");
      router.refresh();
    } else {
      toast.error("Có lỗi xảy ra");
    }
  }

  async function softDelete() {
    if (!confirm("Ẩn vĩnh viễn xe này?")) return;
    const res = await fetch(`/api/admin/vehicles/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Đã ẩn xe");
      router.refresh();
    } else {
      toast.error("Có lỗi xảy ra");
    }
  }

  return (
    <div className="flex justify-end gap-2 text-xs">
      <Link href={`/admin/xe/${id}`} className="text-brand-600 hover:underline">
        Sửa
      </Link>
      <button onClick={toggleActive} className="text-amber-600 hover:underline">
        {active ? "Ẩn" : "Hiện"}
      </button>
      <button onClick={softDelete} className="text-red-600 hover:underline">
        Xoá
      </button>
    </div>
  );
}
