import AdminSidebar from "@/components/admin/Sidebar";
import SignOutButton from "@/components/admin/SignOutButton";
import { auth } from "@/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <div className="flex min-h-screen bg-soft">
      <AdminSidebar />
      <div className="flex-1">
        <header className="flex h-14 items-center justify-end gap-4 border-b border-slate-200 bg-white px-6">
          <span className="text-sm text-ink-mute">{session?.user?.email ?? "Admin"}</span>
          {session?.user && <SignOutButton />}
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
