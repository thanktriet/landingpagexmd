import Image from "next/image";
import Link from "next/link";
import type { Banner } from "@prisma/client";

export default function PromoBanner({ banner }: { banner: Banner | null }) {
  if (!banner) return null;
  const inner = (
    <div className="relative aspect-[5/2] w-full overflow-hidden rounded-xl">
      <Image src={banner.image} alt={banner.title} fill sizes="100vw" className="object-cover" />
    </div>
  );
  return (
    <section className="container py-8">
      {banner.ctaUrl ? <Link href={banner.ctaUrl}>{inner}</Link> : inner}
    </section>
  );
}
