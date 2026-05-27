"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ImageUploader, { type UploadedImage } from "./ImageUploader";

type Category = { id: string; name: string };

type Initial = {
  id?: string;
  slug: string;
  name: string;
  price: string;
  priceRent: string;
  rangeKm: number;
  topSpeed: number;
  battery: string;
  description: string;
  thumbnail: string;
  active: boolean;
  order: number;
  categoryIds: string[];
  images: UploadedImage[];
};

const EMPTY: Initial = {
  slug: "",
  name: "",
  price: "",
  priceRent: "",
  rangeKm: 0,
  topSpeed: 0,
  battery: "",
  description: "",
  thumbnail: "",
  active: true,
  order: 0,
  categoryIds: [],
  images: [],
};

export default function VehicleForm({
  initial,
  categories,
}: {
  initial?: Initial;
  categories: Category[];
}) {
  const router = useRouter();
  const [v, setV] = useState<Initial>(initial ?? EMPTY);
  const [thumbList, setThumbList] = useState<UploadedImage[]>(
    initial?.thumbnail ? [{ url: initial.thumbnail }] : [],
  );
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof Initial>(key: K, val: Initial[K]) {
    setV((p) => ({ ...p, [key]: val }));
  }

  function toggleCategory(id: string) {
    update(
      "categoryIds",
      v.categoryIds.includes(id) ? v.categoryIds.filter((x) => x !== id) : [...v.categoryIds, id],
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (thumbList.length === 0) {
      toast.error("Cần tải ảnh chính (thumbnail)");
      return;
    }
    setSubmitting(true);
    const payload = {
      slug: v.slug,
      name: v.name,
      price: v.price,
      priceRent: v.priceRent || null,
      rangeKm: v.rangeKm,
      topSpeed: v.topSpeed,
      battery: v.battery,
      description: v.description,
      thumbnail: thumbList[0].url,
      active: v.active,
      order: v.order,
      categoryIds: v.categoryIds,
      images: v.images,
    };

    const url = initial?.id ? `/api/admin/vehicles/${initial.id}` : "/api/admin/vehicles";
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
    router.push("/admin/xe");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <div className="card space-y-4 p-5">
        <Field label="Tên xe">
          <input className="input" value={v.name} onChange={(e) => update("name", e.target.value)} required />
        </Field>
        <Field label="Slug (vd: vinfast-feliz-ii)">
          <input
            className="input"
            value={v.slug}
            onChange={(e) => update("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
            required
          />
        </Field>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Giá (VNĐ)">
            <input
              className="input"
              inputMode="numeric"
              value={v.price}
              onChange={(e) => update("price", e.target.value.replace(/\D/g, ""))}
              required
            />
          </Field>
          <Field label="Giá thuê pin (VNĐ, để trống nếu không có)">
            <input
              className="input"
              inputMode="numeric"
              value={v.priceRent}
              onChange={(e) => update("priceRent", e.target.value.replace(/\D/g, ""))}
            />
          </Field>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Quãng đường (km)">
            <input
              type="number"
              className="input"
              value={v.rangeKm}
              onChange={(e) => update("rangeKm", Number(e.target.value))}
              required
            />
          </Field>
          <Field label="Tốc độ tối đa (km/h)">
            <input
              type="number"
              className="input"
              value={v.topSpeed}
              onChange={(e) => update("topSpeed", Number(e.target.value))}
              required
            />
          </Field>
          <Field label="Pin (vd: LFP 22Ah)">
            <input
              className="input"
              value={v.battery}
              onChange={(e) => update("battery", e.target.value)}
              required
            />
          </Field>
        </div>

        <Field label="Mô tả">
          <textarea
            rows={5}
            className="input"
            value={v.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </Field>
      </div>

      <div className="space-y-6">
        <div className="card p-5">
          <div className="label">Trạng thái</div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={v.active}
              onChange={(e) => update("active", e.target.checked)}
            />
            Hiện trên trang web
          </label>
          <div className="mt-3">
            <Field label="Thứ tự hiển thị">
              <input
                type="number"
                className="input"
                value={v.order}
                onChange={(e) => update("order", Number(e.target.value))}
              />
            </Field>
          </div>
        </div>

        <div className="card p-5">
          <div className="label">Danh mục</div>
          <div className="space-y-2">
            {categories.map((c) => (
              <label key={c.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={v.categoryIds.includes(c.id)}
                  onChange={() => toggleCategory(c.id)}
                />
                {c.name}
              </label>
            ))}
            {categories.length === 0 && (
              <p className="text-xs text-ink-mute">Tạo danh mục trước.</p>
            )}
          </div>
        </div>

        <div className="card p-5">
          <div className="label">Ảnh chính (thumbnail)</div>
          <ImageUploader
            multiple={false}
            value={thumbList}
            onChange={setThumbList}
          />
        </div>

        <div className="card p-5">
          <div className="label">Ảnh phụ (gallery)</div>
          <ImageUploader
            value={v.images}
            onChange={(next) => update("images", next)}
          />
        </div>
      </div>

      <div className="flex gap-3 lg:col-span-2">
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Đang lưu..." : "Lưu"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-ghost"
        >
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
