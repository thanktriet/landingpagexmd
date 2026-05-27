import { prisma } from "@/lib/prisma";
import SettingsForm from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  let map: Record<string, string> = {};
  try {
    const rows = await prisma.setting.findMany();
    map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } catch {
    map = {};
  }
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Thiết lập chung</h1>
      <SettingsForm initial={map} />
    </div>
  );
}
