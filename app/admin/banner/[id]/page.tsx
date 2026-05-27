import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import BannerForm from "@/components/admin/BannerForm";

export const dynamic = "force-dynamic";

export default async function EditBannerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let banner;
  try {
    banner = await prisma.banner.findUnique({ where: { id } });
  } catch {
    notFound();
  }
  if (!banner) notFound();
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Sửa banner</h1>
      <BannerForm
        initial={{
          id: banner.id,
          title: banner.title,
          image: banner.image,
          imageMobile: banner.imageMobile ?? "",
          ctaText: banner.ctaText ?? "",
          ctaUrl: banner.ctaUrl ?? "",
          position: banner.position as "hero" | "promo",
          active: banner.active,
          order: banner.order,
        }}
      />
    </div>
  );
}
