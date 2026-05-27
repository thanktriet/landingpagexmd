import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container py-20 text-center">
      <h1 className="text-3xl font-bold">404</h1>
      <p className="mt-2 text-ink-mute">Không tìm thấy trang bạn yêu cầu.</p>
      <Link href="/" className="btn-primary mt-6 inline-flex">
        Về trang chủ
      </Link>
    </div>
  );
}
