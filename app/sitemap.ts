import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const BASE = process.env.NEXTAUTH_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/xe`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/tin-tuc`, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE}/lien-he`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/gioi-thieu`, changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { active: true },
      select: { slug: true, updatedAt: true },
    });
    items.push(
      ...vehicles.map((v) => ({
        url: `${BASE}/xe/${v.slug}`,
        lastModified: v.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    );
    const posts = await prisma.post.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    });
    items.push(
      ...posts.map((p) => ({
        url: `${BASE}/tin-tuc/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    );
  } catch {
    // DB chưa sẵn — trả về sitemap tĩnh
  }
  return items;
}
