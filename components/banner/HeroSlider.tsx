"use client";

import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Slide = {
  id: string;
  title: string;
  image: string;
  ctaText?: string | null;
  ctaUrl?: string | null;
};

export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const [emblaRef, embla] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!embla) return;
    embla.on("select", () => setSelected(embla.selectedScrollSnap()));
    const id = setInterval(() => embla.scrollNext(), 5000);
    return () => clearInterval(id);
  }, [embla]);

  if (slides.length === 0) {
    return (
      <div className="bg-gradient-to-br from-brand-700 to-brand-500 py-20 text-center text-white">
        <div className="container">
          <h1 className="text-3xl font-bold md:text-5xl">VinFast Nam Thắng</h1>
          <p className="mt-3 opacity-90">Đại lý xe điện VinFast tại Cần Thơ</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {slides.map((s) => (
            <div key={s.id} className="relative w-full shrink-0 grow-0 basis-full">
              <div className="relative aspect-[16/9] md:aspect-[21/9]">
                <Image
                  src={s.image}
                  alt={s.title}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
                <div className="absolute inset-0 flex items-center">
                  <div className="container">
                    <h2 className="max-w-xl text-2xl font-bold text-white drop-shadow md:text-4xl">
                      {s.title}
                    </h2>
                    {s.ctaUrl && s.ctaText && (
                      <Link href={s.ctaUrl} className="btn-primary mt-4 inline-flex">
                        {s.ctaText}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Trước"
            onClick={() => embla?.scrollPrev()}
            className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 p-2 shadow hover:bg-white md:block"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Sau"
            onClick={() => embla?.scrollNext()}
            className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 p-2 shadow hover:bg-white md:block"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                aria-label={`Slide ${i + 1}`}
                onClick={() => embla?.scrollTo(i)}
                className={`h-2 rounded-full transition-all ${
                  i === selected ? "w-6 bg-white" : "w-2 bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
