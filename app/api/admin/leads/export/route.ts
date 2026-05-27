import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") ?? "";

  const leads = await prisma.lead.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
  });

  const rows = leads.map((l) => ({
    "Ngày": l.createdAt.toLocaleString("vi-VN"),
    "Họ tên": l.name,
    "SĐT": l.phone,
    "Email": l.email ?? "",
    "Xe quan tâm": l.vehicleName ?? "",
    "Nguồn": l.source === "test-drive" ? "Lái thử" : "Liên hệ",
    "Trạng thái": l.status,
    "Lời nhắn": l.message ?? "",
    "Ghi chú": l.note ?? "",
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = [
    { wch: 18 }, { wch: 20 }, { wch: 14 }, { wch: 24 },
    { wch: 22 }, { wch: 10 }, { wch: 12 }, { wch: 40 }, { wch: 30 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Leads");

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
  const fname = `leads-${new Date().toISOString().slice(0, 10)}.xlsx`;
  const body = new Uint8Array(buf);
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${fname}"`,
    },
  });
}
