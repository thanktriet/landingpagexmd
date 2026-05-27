"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Upload, X } from "lucide-react";

export type UploadedImage = { url: string; alt?: string; thumb?: string };

type Props = {
  multiple?: boolean;
  value: UploadedImage[];
  onChange: (next: UploadedImage[]) => void;
};

export default function ImageUploader({ multiple = true, value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("file", f));
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error ?? "Upload thất bại");
        return;
      }
      const data: { files: UploadedImage[] } = await res.json();
      onChange(multiple ? [...value, ...data.files] : data.files.slice(0, 1));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="btn-outline"
      >
        <Upload className="h-4 w-4" /> {uploading ? "Đang tải..." : "Tải ảnh"}
      </button>

      {value.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {value.map((img, i) => (
            <div key={img.url} className="group relative">
              <div className="relative aspect-square overflow-hidden rounded-md border border-slate-200 bg-soft">
                <Image
                  src={img.thumb ?? img.url}
                  alt={img.alt ?? ""}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() => remove(i)}
                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100"
                aria-label="Xoá"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
