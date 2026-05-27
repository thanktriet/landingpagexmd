import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Giới thiệu" };

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <div className="container py-10">
      <h1 className="text-2xl font-bold md:text-3xl">Về VinFast Nam Thắng</h1>
      <div className="prose prose-slate mt-6 max-w-3xl">
        <p>{s.footer_about ?? "Đại lý xe điện VinFast tại Cần Thơ. Tư vấn và lái thử miễn phí."}</p>
        <p>
          Chúng tôi cung cấp đầy đủ các dòng xe điện VinFast với chính sách bảo hành chính hãng,
          dịch vụ tận nơi và đội ngũ tư vấn nhiệt tình. Hãy liên hệ chúng tôi để được trải nghiệm
          xe và nhận ưu đãi tốt nhất.
        </p>
      </div>
    </div>
  );
}
