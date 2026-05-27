"use client";

import { useState } from "react";
import { toast } from "sonner";

export default function ChangePasswordForm() {
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const next = String(fd.get("next") ?? "");
    const confirm = String(fd.get("confirm") ?? "");
    if (next !== confirm) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }
    setSubmitting(true);
    const res = await fetch("/api/admin/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current: fd.get("current"), next }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast.error(err.error ?? "Đổi mật khẩu thất bại");
      return;
    }
    toast.success("Đã đổi mật khẩu");
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="current" className="label">Mật khẩu hiện tại</label>
        <input id="current" name="current" type="password" required className="input" />
      </div>
      <div>
        <label htmlFor="next" className="label">Mật khẩu mới (≥ 8 ký tự)</label>
        <input id="next" name="next" type="password" required minLength={8} className="input" />
      </div>
      <div>
        <label htmlFor="confirm" className="label">Xác nhận mật khẩu mới</label>
        <input id="confirm" name="confirm" type="password" required minLength={8} className="input" />
      </div>
      <button type="submit" disabled={submitting} className="btn-primary w-full">
        {submitting ? "Đang đổi..." : "Đổi mật khẩu"}
      </button>
    </form>
  );
}
