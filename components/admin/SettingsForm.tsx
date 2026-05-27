"use client";

import { useState } from "react";
import { toast } from "sonner";

const TABS = [
  { id: "contact", label: "Liên hệ" },
  { id: "social", label: "Mạng xã hội" },
  { id: "seo", label: "SEO" },
  { id: "notify", label: "Thông báo" },
  { id: "home", label: "Trang chủ" },
];

const FIELDS: Record<string, { key: string; label: string; type?: "textarea" }[]> = {
  contact: [
    { key: "hotline", label: "Hotline" },
    { key: "address", label: "Địa chỉ" },
    { key: "working_hours", label: "Giờ làm việc" },
    { key: "email", label: "Email công khai" },
    { key: "map_embed", label: "Mã nhúng Google Maps (iframe)", type: "textarea" },
  ],
  social: [
    { key: "zalo_url", label: "Zalo URL" },
    { key: "facebook_url", label: "Facebook URL" },
    { key: "youtube_url", label: "YouTube URL" },
    { key: "tiktok_url", label: "TikTok URL" },
  ],
  seo: [
    { key: "seo_title", label: "Tiêu đề SEO mặc định" },
    { key: "seo_description", label: "Mô tả SEO mặc định", type: "textarea" },
    { key: "seo_og_image", label: "OG image URL" },
  ],
  notify: [
    { key: "notify_email", label: "Email nhận leads" },
    { key: "telegram_chat_id", label: "Telegram chat_id (nhắn /start cho bot rồi lấy ID)" },
  ],
  home: [
    { key: "footer_about", label: "Mô tả ngắn ở footer", type: "textarea" },
    { key: "tech_features", label: "Công nghệ (JSON: [{icon,title,description}, …])", type: "textarea" },
  ],
};

export default function SettingsForm({ initial }: { initial: Record<string, string> }) {
  const [tab, setTab] = useState("contact");
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSaving(false);
    if (res.ok) toast.success("Đã lưu thiết lập");
    else toast.error("Lưu thất bại");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 border-b border-slate-200">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t.id ? "border-brand-500 text-brand-700" : "border-transparent text-ink-mute"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="card max-w-3xl space-y-4 p-5">
        {FIELDS[tab].map((f) => (
          <div key={f.key}>
            <label className="label" htmlFor={f.key}>
              {f.label}
            </label>
            {f.type === "textarea" ? (
              <textarea
                id={f.key}
                rows={4}
                className="input"
                value={values[f.key] ?? ""}
                onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
              />
            ) : (
              <input
                id={f.key}
                className="input"
                value={values[f.key] ?? ""}
                onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
              />
            )}
          </div>
        ))}
      </div>
      <button onClick={save} disabled={saving} className="btn-primary">
        {saving ? "Đang lưu..." : "Lưu thiết lập"}
      </button>
    </div>
  );
}
