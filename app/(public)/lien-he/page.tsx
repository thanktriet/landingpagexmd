import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { getAllVehicles } from "@/lib/queries";
import ContactForm from "@/components/contact/ContactForm";
import { Phone, MapPin, Mail, Clock } from "lucide-react";

export const metadata: Metadata = { title: "Liên hệ" };

export default async function ContactPage() {
  const [s, vehicles] = await Promise.all([getSettings(), getAllVehicles()]);

  return (
    <div className="container py-10">
      <h1 className="text-2xl font-bold md:text-3xl">Liên hệ</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <InfoRow icon={MapPin} label="Địa chỉ" value={s.address ?? "10362 Võ Nguyên Giáp, Cần Thơ"} />
          <InfoRow icon={Phone} label="Hotline" value={s.hotline ?? "0907 697 036"} />
          <InfoRow icon={Mail} label="Email" value={s.email ?? "info@namthang.vn"} />
          <InfoRow icon={Clock} label="Giờ làm việc" value={s.working_hours ?? "8:00 - 20:00 hằng ngày"} />
          {s.map_embed && (
            <div
              className="aspect-video overflow-hidden rounded-xl"
              dangerouslySetInnerHTML={{ __html: s.map_embed }}
            />
          )}
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-semibold">Gửi yêu cầu tư vấn</h2>
          <div className="mt-4">
            <ContactForm vehicleOptions={vehicles.map((v) => ({ id: v.id, name: v.name }))} />
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 h-5 w-5 text-brand-600" />
      <div>
        <div className="text-xs uppercase text-ink-mute">{label}</div>
        <div className="text-sm font-medium">{value}</div>
      </div>
    </div>
  );
}
