"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import RichEditor from "./RichEditor";
import ImageUploader, { type UploadedImage } from "./ImageUploader";

type Initial = {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  thumbnail: string;
  published: boolean;
};

const EMPTY: Initial = {
  slug: "",
  title: "",
  excerpt: "",
  content: "",
  thumbnail: "",
  published: false,
};

export default function PostForm({ initial }: { initial?: Initial }) {
  const router = useRouter();
  const [v, setV] = useState<Initial>(initial ?? EMPTY);
  const [thumbList, setThumbList] = useState<UploadedImage[]>(
    initial?.thumbnail ? [{ url: initial.thumbnail }] : [],
  );
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (thumbList.length === 0) {
      toast.error("Cần tải ảnh đại diện");
      return;
    }
    if (!v.content || v.content === "<p></p>") {
      toast.error("Cần viết nội dung bài viết");
      return;
    }
    setSubmitting(true);
    const payload = { ...v, thumbnail: thumbList[0].url };
    const url = initial?.id ? `/api/admin/posts/${initial.id}` : "/api/admin/posts";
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
    router.push("/admin/tin-tuc");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 lg:grid-cols-[2fr_1fr]">
      <div className="space-y-4">
        <div className="card space-y-3 p-4">
          <Field label="Tiêu đề">
            <input className="input" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} required />
          </Field>
          <Field label="Slug">
            <input
              className="input"
              value={v.slug}
              onChange={(e) =>
                setV({ ...v, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })
              }
              required
            />
          </Field>
          <Field label="Tóm tắt">
            <textarea
              rows={3}
              className="input"
              value={v.excerpt}
              onChange={(e) => setV({ ...v, excerpt: e.target.value })}
            />
          </Field>
        </div>
        <div>
          <div className="label">Nội dung</div>
          <RichEditor value={v.content} onChange={(html) => setV({ ...v, content: html })} />
        </div>
      </div>

      <div className="space-y-4">
        <div className="card p-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={v.published}
              onChange={(e) => setV({ ...v, published: e.target.checked })}
            />
            Đăng công khai
          </label>
        </div>
        <div className="card p-4">
          <div className="label">Ảnh đại diện</div>
          <ImageUploader multiple={false} value={thumbList} onChange={setThumbList} />
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={submitting} className="btn-primary flex-1">
            {submitting ? "Đang lưu..." : "Lưu"}
          </button>
          <button type="button" onClick={() => router.back()} className="btn-ghost">
            Huỷ
          </button>
        </div>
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
