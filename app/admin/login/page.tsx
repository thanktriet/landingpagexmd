import LoginForm from "@/components/admin/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-soft p-4">
      <div className="card w-full max-w-md p-8">
        <h1 className="mb-1 text-2xl font-bold text-brand-700">VFXM Admin</h1>
        <p className="mb-6 text-sm text-ink-mute">Đăng nhập để quản lý nội dung</p>
        <LoginForm />
      </div>
    </div>
  );
}
