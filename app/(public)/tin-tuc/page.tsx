import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getPublishedPosts } from "@/lib/queries";

export const revalidate = 300;

export const metadata: Metadata = { title: "Tin tức" };

export default async function PostListPage() {
  const posts = await getPublishedPosts(20);

  return (
    <div className="container py-10">
      <h1 className="mb-6 text-2xl font-bold md:text-3xl">Tin tức</h1>
      {posts.length === 0 ? (
        <p className="text-ink-mute">Chưa có bài viết.</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Link key={p.id} href={`/tin-tuc/${p.slug}`} className="card overflow-hidden">
              <div className="relative aspect-video bg-soft">
                <Image src={p.thumbnail} alt={p.title} fill sizes="33vw" className="object-cover" />
              </div>
              <div className="p-4">
                <h2 className="line-clamp-2 text-base font-semibold">{p.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-ink-mute">{p.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
