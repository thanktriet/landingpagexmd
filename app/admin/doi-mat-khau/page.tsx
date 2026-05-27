import ChangePasswordForm from "@/components/admin/ChangePasswordForm";

export default function ChangePasswordPage() {
  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-2xl font-bold">Đổi mật khẩu</h1>
      <div className="card p-5">
        <ChangePasswordForm />
      </div>
    </div>
  );
}
