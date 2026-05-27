"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/admin/login" })}
      className="flex items-center gap-1.5 text-sm text-ink-mute hover:text-ink"
    >
      <LogOut className="h-4 w-4" /> Đăng xuất
    </button>
  );
}
