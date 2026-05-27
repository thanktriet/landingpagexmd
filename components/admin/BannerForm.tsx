"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ImageUploader, { type UploadedImage } from "./ImageUploader";

type Initial = {
  id?: string;
  title: string;
  image: string;
  imageMobile: string;
  ctaText: string;
  ctaUrl: string;
  position: "hero" | "promo";
  active: boolean;
  order: number;
};

const EMPTY: Initial = {
  title: "",
  image: "",
  imageMobile: "",
  ctaText: "",
  ctaUrl: "",
  position: "hero",
  active: true,
  order: 0,
};

export default function BannerForm({ initial }: { initial?: Initial }) {
  const router = useRouter();
  const [v, setV] = useState<Initial>(initial ?? EMPTY);
  const [imgList, setImgList] = useState<UploadedImage[]>(
    initial?.image ? [{ url: initial.image }] : [],
  );
  const [imgMobileList, setImgMobileList] = useState<UploadedImage[]>(
    initial?.imageMobile ? [{ url: initial.imageMobile }] : [],
  );
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (imgList.length === 0) {
      toast.error("Cần tải ảnh banner");
      return;
    }
    setSubmitting(true);
    const payload = {
      title: v.title,
      image: imgList[0].url,
      imageMobile: imgMobileList[0]?.url ?? null,
      ctaText: v.ctaText || null,
      ctaUrl: v.ctaUrl || null,
      position: v.position,
      active: v.active,
      order: v.order,
    };
    const url = initial?.id ? `/api/admin/banners/${initial.id}` : "/api/admin/banners";
    const method = initial?.id ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSubmitting(false);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      toast.error(err.error ?? "Lưu thất bại");
      return;
    }
    toast.success("Đã lưu");
    router.push("/admin/banner");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-3xl gap-4">
      <div className="card space-y-4 p-5">
        <Field label="Tiêu đề">
          <input className="input" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} required />
        </Field>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Vị trí">
            <select
              className="input"
              value={v.position}
              onChange={(e) => setV({ ...v, position: e.target.value as "hero" | "promo" })}
            >
              <option value="hero">Hero (slider trang chủ)</option>
              <option value="promo">Promo (banner quảng cáo)</option>
            </select>
          </Field>
          <Field label="Thứ tự">
            <input
              type="number"
              className="input"
              value={v.order}
              onChange={(e) => setV({ ...v, order: Number(e.target.value) })}
            />
          </Field>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="CTA Text">
            <input className="input" value={v.ctaText} onChange={(e) => setV({ ...v, ctaText: e.target.value })} />
          </Field>
          <Field label="CTA URL">
            <input className="input" value={v.ctaUrl} onChange={(e) => setV({ ...v, ctaUrl: e.target.value })} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} />
          Hiện banner
        </label>
      </div>

      <div className="card p-5">
        <div className="label">Ảnh desktop</div>
        <ImageUploader multiple={false} value={imgList} onChange={setImgList} />
      </div>
      <div className="card p-5">
        <div className="label">Ảnh mobile (tuỳ chọn)</div>
        <ImageUploader multiple={false} value={imgMobileList} onChange={setImgMobileList} />
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Đang lưu..." : "Lưu"}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-ghost">
          Huỷ
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label">{label}</div>
      {children}
    </div>
  );
}
