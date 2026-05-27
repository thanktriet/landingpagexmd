import type { Metadata } from "next";

export const metadata: Metadata = { title: "Chính sách bảo mật" };

export default function PrivacyPage() {
  return (
    <div className="container py-10">
      <h1 className="text-2xl font-bold md:text-3xl">Chính sách bảo mật</h1>
      <div className="prose prose-slate mt-6 max-w-3xl">
        <p>
          Chúng tôi cam kết bảo vệ thông tin cá nhân của khách hàng. Thông tin bạn cung cấp qua
          form chỉ được dùng để liên hệ tư vấn, không chia sẻ cho bên thứ ba ngoài mục đích cung
          cấp dịch vụ.
        </p>
        <h2>Thu thập thông tin</h2>
        <p>Họ tên, số điện thoại, email và lời nhắn khi bạn gửi form liên hệ hoặc đăng ký lái thử.</p>
        <h2>Sử dụng thông tin</h2>
        <p>Liên hệ tư vấn sản phẩm, mời lái thử, gửi thông tin khuyến mãi (nếu được đồng ý).</p>
        <h2>Liên hệ</h2>
        <p>Nếu có câu hỏi, vui lòng liên hệ qua hotline 0907 697 036.</p>
      </div>
    </div>
  );
}
