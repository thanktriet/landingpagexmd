"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type Initial = {
  id: string;
  status: string;
  note: string;
};

const STATUSES: { value: "new" | "contacted" | "closed"; label: string }[] = [
  { value: "new", label: "Chưa liên hệ" },
  { value: "contacted", label: "Đã liên hệ" },
  { value: "closed", label: "Đã đóng" },
];

export default function LeadStatusEditor({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [status, setStatus] = useState(initial.status);
  const [note, setNote] = useState(initial.note);
  const [saving, setSaving] = useState(false);

  async function save(patch: { status?: string; note?: string }) {
    setSaving(true);
    const res = await fetch(`/api/admin/leads/${initial.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    setSaving(false);
    if (!res.ok) toast.error("Lưu thất bại");
    else {
      toast.success("Đã lưu");
      router.refresh();
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="label">Trạng thái</div>
        <div className="flex gap-2">
          {STATUSES.map((s) => (
            <button
              key={s.value}
              type="button"
              disabled={saving}
              onClick={() => {
                setStatus(s.value);
                save({ status: s.value });
              }}
              className={`rounded-full border px-4 py-1.5 text-sm ${
                status === s.value
                  ? "border-brand-500 bg-brand-500 text-white"
                  : "border-slate-300 hover:border-brand-500"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="label">Ghi chú nội bộ</div>
        <textarea
          rows={4}
          className="input"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => note !== initial.note && save({ note })}
        />
      </div>
    </div>
  );
}
