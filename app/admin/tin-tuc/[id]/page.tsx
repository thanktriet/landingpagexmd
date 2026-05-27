import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PostForm from "@/components/admin/PostForm";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let post;
  try {
    post = await prisma.post.findUnique({ where: { id } });
  } catch {
    notFound();
  }
  if (!post) notFound();

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Sửa bài</h1>
      <PostForm
        initial={{
          id: post.id,
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          thumbnail: post.thumbnail,
          published: post.published,
        }}
      />
    </div>
  );
}
