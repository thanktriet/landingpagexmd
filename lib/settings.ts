import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export type SettingsMap = Record<string, string>;

async function loadSettings(): Promise<SettingsMap> {
  try {
    const rows = await prisma.setting.findMany();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } catch {
    return {};
  }
}

export const getSettings = unstable_cache(loadSettings, ["settings"], {
  tags: ["settings"],
  revalidate: 300,
});

export function getSetting(map: SettingsMap, key: string, fallback = ""): string {
  return map[key] ?? fallback;
}
