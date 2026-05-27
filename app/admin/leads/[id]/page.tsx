import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import LeadStatusEditor from "@/components/admin/LeadStatusEditor";

export const dynamic = "force-dynamic";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let lead;
  try {
    lead = await prisma.lead.findUnique({ where: { id } });
  } catch {
    notFound();
  }
  if (!lead) notFound();

  const phoneDigits = lead.phone.replace(/\D/g, "");

  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">Chi tiết lead</h1>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="card p-5">
          <Row label="Họ tên" value={lead.name} />
          <Row label="SĐT" value={lead.phone} />
          <Row label="Email" value={lead.email ?? "—"} />
          <Row label="Xe quan tâm" value={lead.vehicleName ?? "—"} />
          <Row label="Nguồn" value={lead.source === "test-drive" ? "Lái thử" : "Liên hệ"} />
          <Row label="Lúc" value={new Date(lead.createdAt).toLocaleString("vi-VN")} />
          {lead.message && (
            <div className="mt-3 border-t border-slate-100 pt-3 text-sm">
              <div className="text-xs uppercase text-ink-mute">Lời nhắn</div>
              <div className="mt-1 whitespace-pre-wrap">{lead.message}</div>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <a className="btn-primary" href={`tel:${lead.phone}`}>Gọi</a>
            <a className="btn-outline" href={`https://zalo.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer">
              Mở Zalo
            </a>
          </div>
        </div>
        <div className="card p-5">
          <LeadStatusEditor
            initial={{ id: lead.id, status: lead.status, note: lead.note ?? "" }}
          />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-slate-100 py-2 text-sm last:border-b-0">
      <span className="text-ink-mute">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
