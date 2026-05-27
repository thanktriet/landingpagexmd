import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-700">
          <span className="text-xl">VinFast</span>
          <span className="text-sm font-semibold text-ink-mute">Nam Thắng</span>
        </Link>
        <nav className="hidden gap-6 text-sm font-medium text-ink md:flex">
          <Link href="/" className="hover:text-brand-600">
            Trang chủ
          </Link>
          <Link href="/xe" className="hover:text-brand-600">
            Sản phẩm
          </Link>
          <Link href="/tin-tuc" className="hover:text-brand-600">
            Tin tức
          </Link>
          <Link href="/gioi-thieu" className="hover:text-brand-600">
            Giới thiệu
          </Link>
          <Link href="/lien-he" className="hover:text-brand-600">
            Liên hệ
          </Link>
        </nav>
        <Link href="/lien-he" className="btn-primary hidden md:inline-flex">
          Đăng ký lái thử
        </Link>
      </div>
    </header>
  );
}
