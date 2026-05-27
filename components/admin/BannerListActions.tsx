"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function BannerListActions({ id }: { id: string }) {
  const router = useRouter();
  async function remove() {
    if (!confirm("Xoá banner này?")) return;
    const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Đã xoá");
      router.refresh();
    } else toast.error("Xoá thất bại");
  }
  return (
    <div className="flex justify-end gap-2 text-xs">
      <Link href={`/admin/banner/${id}`} className="text-brand-600 hover:underline">
        Sửa
      </Link>
      <button onClick={remove} className="text-red-600 hover:underline">
        Xoá
      </button>
    </div>
  );
}
