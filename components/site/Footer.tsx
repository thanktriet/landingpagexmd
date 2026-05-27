import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-soft">
      <div className="container grid gap-8 py-10 md:grid-cols-4">
        <div>
          <div className="text-lg font-bold text-brand-700">VinFast Nam Thắng</div>
          <p className="mt-2 text-sm text-ink-mute">
            Đại lý xe điện VinFast tại Cần Thơ. Tư vấn và lái thử miễn phí.
          </p>
        </div>
        <div>
          <div className="mb-3 text-sm font-semibold">Sản phẩm</div>
          <ul className="space-y-2 text-sm text-ink-mute">
            <li><Link href="/xe" className="hover:text-brand-600">Tất cả xe</Link></li>
            <li><Link href="/xe?cat=noi-bat" className="hover:text-brand-600">Nổi bật</Link></li>
            <li><Link href="/xe?cat=ban-chay" className="hover:text-brand-600">Bán chạy</Link></li>
            <li><Link href="/xe?cat=moi" className="hover:text-brand-600">Mới ra mắt</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-3 text-sm font-semibold">Liên hệ</div>
          <ul className="space-y-2 text-sm text-ink-mute">
            <li>10362 Võ Nguyên Giáp, Cần Thơ</li>
            <li>Hotline: 0907 697 036</li>
            <li>Giờ: 8:00 - 20:00 hằng ngày</li>
          </ul>
        </div>
        <div>
          <div className="mb-3 text-sm font-semibold">Theo dõi</div>
          <ul className="space-y-2 text-sm text-ink-mute">
            <li><Link href="/chinh-sach-bao-mat" className="hover:text-brand-600">Chính sách bảo mật</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-ink-mute">
        © {new Date().getFullYear()} VinFast Nam Thắng
      </div>
    </footer>
  );
}
