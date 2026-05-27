import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import VehicleGallery from "@/components/vehicle/VehicleGallery";
import VehicleCard from "@/components/vehicle/VehicleCard";
import ContactForm from "@/components/contact/ContactForm";
import { getVehicleBySlug, getRelatedVehicles } from "@/lib/queries";
import { formatVnd } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const v = await getVehicleBySlug(slug);
  if (!v) return { title: "Không tìm thấy xe" };
  return {
    title: v.name,
    description: v.description.slice(0, 160),
    openGraph: {
      title: v.name,
      description: v.description.slice(0, 160),
      images: [v.thumbnail],
    },
  };
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const v = await getVehicleBySlug(slug);
  if (!v) notFound();

  const categoryIds = v.categories.map((c) => c.categoryId);
  const related = await getRelatedVehicles(v.id, categoryIds, 4);

  const galleryImages = [
    { url: v.thumbnail, alt: v.name },
    ...v.images.map((img) => ({ url: img.url, alt: img.alt || v.name })),
  ];

  const productJsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: v.name,
    image: [v.thumbnail],
    description: v.description,
    offers: {
      "@type": "Offer",
      priceCurrency: "VND",
      price: Number(v.price),
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="container py-8">
      <nav className="mb-4 text-sm text-ink-mute">
        <Link href="/" className="hover:text-brand-600">Trang chủ</Link> / {" "}
        <Link href="/xe" className="hover:text-brand-600">Sản phẩm</Link> / {" "}
        <span className="text-ink">{v.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <VehicleGallery images={galleryImages} name={v.name} />

        <div>
          <h1 className="text-2xl font-bold md:text-3xl">{v.name}</h1>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-brand-700">{formatVnd(v.price)}</span>
            {v.priceRent && (
              <span className="text-sm text-ink-mute">
                Thuê pin: {formatVnd(v.priceRent)}
              </span>
            )}
          </div>

          <table className="mt-5 w-full text-sm">
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2 text-ink-mute">Quãng đường</td>
                <td className="py-2 text-right font-medium">{v.rangeKm} km</td>
              </tr>
              <tr>
                <td className="py-2 text-ink-mute">Tốc độ tối đa</td>
                <td className="py-2 text-right font-medium">{v.topSpeed} km/h</td>
              </tr>
              <tr>
                <td className="py-2 text-ink-mute">Pin</td>
                <td className="py-2 text-right font-medium">{v.battery}</td>
              </tr>
            </tbody>
          </table>

          <p className="mt-5 text-sm leading-relaxed text-ink">{v.description}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a href="tel:0907697036" className="btn-outline">
              Gọi tư vấn
            </a>
            <a href="#lai-thu" className="btn-primary">
              Đăng ký lái thử
            </a>
          </div>
        </div>
      </div>

      <section id="lai-thu" className="card mx-auto mt-12 max-w-3xl p-6">
        <h2 className="text-xl font-bold">Đăng ký lái thử {v.name}</h2>
        <p className="mt-1 text-sm text-ink-mute">
          Điền thông tin, chúng tôi sẽ liên hệ sắp xếp lịch lái thử miễn phí.
        </p>
        <div className="mt-4">
          <ContactForm vehicleId={v.id} source="test-drive" compact />
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">Sản phẩm tương tự</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((rv) => (
              <VehicleCard key={rv.id} v={rv} />
            ))}
          </div>
        </section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
    </div>
  );
}
