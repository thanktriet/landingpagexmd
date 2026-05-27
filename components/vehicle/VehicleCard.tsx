import Image from "next/image";
import Link from "next/link";
import { Battery, Gauge, MapPin } from "lucide-react";
import { formatVnd } from "@/lib/utils";
import type { VehicleListItem } from "@/lib/queries";

export default function VehicleCard({ v }: { v: VehicleListItem }) {
  return (
    <Link
      href={`/xe/${v.slug}`}
      className="card group block overflow-hidden transition hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] bg-soft">
        <Image
          src={v.thumbnail}
          alt={v.name}
          fill
          sizes="(max-width: 768px) 80vw, (max-width: 1024px) 33vw, 25vw"
          className="object-contain transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </div>
      <div className="p-4">
        <h3 className="text-base font-semibold text-ink">{v.name}</h3>
        <ul className="mt-2 space-y-1 text-xs text-ink-mute">
          <li className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" /> Quãng đường: {v.rangeKm} km
          </li>
          <li className="flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5" /> Tốc độ: {v.topSpeed} km/h
          </li>
          <li className="flex items-center gap-1.5">
            <Battery className="h-3.5 w-3.5" /> Pin: {v.battery}
          </li>
        </ul>
        <div className="mt-3 flex items-end justify-between border-t border-slate-100 pt-3">
          <div>
            <div className="text-base font-bold text-brand-700">{formatVnd(v.price)}</div>
            {v.priceRent && (
              <div className="text-xs text-ink-mute">Thuê pin: {formatVnd(v.priceRent)}</div>
            )}
          </div>
          <span className="text-xs font-medium text-brand-600 group-hover:underline">
            Chi tiết →
          </span>
        </div>
      </div>
    </Link>
  );
}
