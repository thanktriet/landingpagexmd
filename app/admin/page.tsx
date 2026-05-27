import { prisma } from "@/lib/prisma";
import { Car, Inbox, Mail } from "lucide-react";

export const dynamic = "force-dynamic";

async function loadStats() {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [vehicles, leadsTotal, leadsNew, leads7d] = await Promise.all([
      prisma.vehicle.count({ where: { active: true } }),
      prisma.lead.count(),
      prisma.lead.count({ where: { status: "new" } }),
      prisma.lead.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    ]);
    return { vehicles, leadsTotal, leadsNew, leads7d };
  } catch {
    return { vehicles: 0, leadsTotal: 0, leadsNew: 0, leads7d: 0 };
  }
}

export default async function AdminDashboard() {
  const s = await loadStats();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Tổng quan</h1>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat icon={Car} label="Xe đang bán" value={s.vehicles} />
        <Stat icon={Inbox} label="Leads tổng" value={s.leadsTotal} />
        <Stat icon={Mail} label="Leads chưa liên hệ" value={s.leadsNew} accent />
        <Stat icon={Inbox} label="Leads 7 ngày" value={s.leads7d} />
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-full ${
          accent ? "bg-accent/15 text-accent-dark" : "bg-brand-50 text-brand-600"
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-xs text-ink-mute">{label}</div>
      </div>
    </div>
  );
}
