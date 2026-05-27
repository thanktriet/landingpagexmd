import Link from "next/link";
import { LayoutDashboard, Car, Tag, Image, Newspaper, Inbox, Settings, KeyRound } from "lucide-react";

const items = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/xe", label: "Xe", icon: Car },
  { href: "/admin/danh-muc", label: "Danh mục", icon: Tag },
  { href: "/admin/banner", label: "Banner", icon: Image },
  { href: "/admin/tin-tuc", label: "Tin tức", icon: Newspaper },
  { href: "/admin/leads", label: "Leads", icon: Inbox },
  { href: "/admin/thiet-lap", label: "Thiết lập", icon: Settings },
  { href: "/admin/doi-mat-khau", label: "Đổi mật khẩu", icon: KeyRound },
];

export default function AdminSidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white md:block">
      <div className="px-5 py-5">
        <Link href="/admin" className="text-base font-bold text-brand-700">
          VFXM Admin
        </Link>
      </div>
      <nav className="px-2">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className="mb-1 flex items-center gap-2 rounded-md px-3 py-2 text-sm text-ink hover:bg-soft"
          >
            <it.icon className="h-4 w-4" />
            {it.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
