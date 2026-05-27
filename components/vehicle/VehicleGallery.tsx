"use client";

import { useState } from "react";
import Image from "next/image";

type Img = { url: string; alt?: string };

export default function VehicleGallery({ images, name }: { images: Img[]; name: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) return null;
  return (
    <div>
      <div className="card relative aspect-[4/3] overflow-hidden bg-soft">
        <Image
          src={images[active].url}
          alt={images[active].alt || name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`relative aspect-square overflow-hidden rounded-md border ${
                i === active ? "border-brand-500" : "border-slate-200"
              }`}
              aria-label={`Ảnh ${i + 1}`}
            >
              <Image src={img.url} alt={img.alt || name} fill sizes="120px" className="object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
