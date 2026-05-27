import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import { getPostBySlug } from "@/lib/queries";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPostBySlug(slug);
  if (!p) return { title: "Không tìm thấy" };
  return { title: p.title, description: p.excerpt };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = await getPostBySlug(slug);
  if (!p) notFound();

  return (
    <article className="container py-10">
      <h1 className="mx-auto max-w-3xl text-3xl font-bold">{p.title}</h1>
      {p.publishedAt && (
        <p className="mx-auto mt-2 max-w-3xl text-sm text-ink-mute">
          {new Date(p.publishedAt).toLocaleDateString("vi-VN")}
        </p>
      )}
      <div className="mx-auto mt-6 max-w-3xl">
        <div className="relative aspect-video overflow-hidden rounded-xl">
          <Image src={p.thumbnail} alt={p.title} fill sizes="(max-width:1024px) 100vw, 800px" className="object-cover" />
        </div>
        <div
          className="prose prose-slate mt-6 max-w-none"
          dangerouslySetInnerHTML={{ __html: p.content }}
        />
      </div>
    </article>
  );
}
