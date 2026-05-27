import Link from "next/link";
import VehicleCard from "./VehicleCard";
import type { VehicleListItem } from "@/lib/queries";

type Props = {
  title: string;
  subtitle?: string;
  vehicles: VehicleListItem[];
  viewAllHref?: string;
};

export default function VehicleSection({ title, subtitle, vehicles, viewAllHref }: Props) {
  if (vehicles.length === 0) return null;
  return (
    <section className="container py-10 md:py-14">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-ink md:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-ink-mute">{subtitle}</p>}
        </div>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-sm font-medium text-brand-600 hover:underline">
            Xem tất cả →
          </Link>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {vehicles.map((v) => (
          <VehicleCard key={v.id} v={v} />
        ))}
      </div>
    </section>
  );
}
