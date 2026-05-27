"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function PostListActions({ id }: { id: string }) {
  const router = useRouter();
  async function remove() {
    if (!confirm("Xoá bài này?")) return;
    const res = await fetch(`/api/admin/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Đã xoá");
      router.refresh();
    } else toast.error("Xoá thất bại");
  }
  return (
    <div className="flex justify-end gap-2 text-xs">
      <Link href={`/admin/tin-tuc/${id}`} className="text-brand-600 hover:underline">
        Sửa
      </Link>
      <button onClick={remove} className="text-red-600 hover:underline">
        Xoá
      </button>
    </div>
  );
}
