import VehicleCard from "@/components/vehicle/VehicleCard";
import { getAllVehicles } from "@/lib/queries";
import Link from "next/link";
import type { Metadata } from "next";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Tất cả sản phẩm",
  description: "Danh sách xe điện VinFast tại VinFast Nam Thắng.",
};

const FILTERS = [
  { slug: "", label: "Tất cả" },
  { slug: "noi-bat", label: "Nổi bật" },
  { slug: "ban-chay", label: "Bán chạy" },
  { slug: "moi", label: "Mới" },
];

export default async function VehicleListPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  const { cat } = await searchParams;
  const vehicles = await getAllVehicles(cat);

  return (
    <div className="container py-10">
      <h1 className="text-2xl font-bold md:text-3xl">Tất cả sản phẩm</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = (cat ?? "") === f.slug;
          return (
            <Link
              key={f.slug || "all"}
              href={f.slug ? `/xe?cat=${f.slug}` : "/xe"}
              className={`rounded-full border px-4 py-1.5 text-sm ${
                active
                  ? "border-brand-500 bg-brand-500 text-white"
                  : "border-slate-300 hover:border-brand-500"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      {vehicles.length === 0 ? (
        <p className="mt-10 text-center text-ink-mute">Chưa có xe trong danh mục này.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {vehicles.map((v) => (
            <VehicleCard key={v.id} v={v} />
          ))}
        </div>
      )}
    </div>
  );
}
