import { prisma } from "@/lib/prisma";
import LeadsTable from "@/components/admin/LeadsTable";

export const dynamic = "force-dynamic";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const status = sp.status ?? "";
  const q = sp.q ?? "";
  const page = Math.max(1, Number(sp.page ?? "1"));
  const pageSize = 20;

  let items: Array<{
    id: string;
    name: string;
    phone: string;
    email: string | null;
    vehicleName: string | null;
    source: string;
    status: string;
    createdAt: Date;
  }> = [];
  let total = 0;
  try {
    const where = {
      ...(status ? { status } : {}),
      ...(q
        ? { OR: [{ name: { contains: q } }, { phone: { contains: q } }, { email: { contains: q } }] }
        : {}),
    };
    [items, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          vehicleName: true,
          source: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.lead.count({ where }),
    ]);
  } catch {
    items = [];
    total = 0;
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Leads</h1>
        <a
          href={`/api/admin/leads/export${status ? `?status=${status}` : ""}`}
          className="btn-outline"
        >
          Export Excel
        </a>
      </div>
      <LeadsTable
        items={items}
        total={total}
        page={page}
        pageSize={pageSize}
        status={status}
        q={q}
      />
    </div>
  );
}
