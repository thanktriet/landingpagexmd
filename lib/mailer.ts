import nodemailer, { type Transporter } from "nodemailer";
import { logger } from "./logger";

let cached: Transporter | null = null;

function getTransport(): Transporter | null {
  if (cached) return cached;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  cached = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT ?? 587),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return cached;
}

type LeadPayload = {
  name: string;
  phone: string;
  email?: string | null;
  message?: string | null;
  vehicleName?: string | null;
  source: string;
};

export async function sendLeadEmail(to: string, lead: LeadPayload): Promise<void> {
  const transport = getTransport();
  if (!transport) {
    logger.warn("SMTP chưa cấu hình, bỏ qua gửi email");
    return;
  }
  const sourceLabel = lead.source === "test-drive" ? "Đăng ký lái thử" : "Liên hệ";
  const html = `
    <h2>${sourceLabel} mới</h2>
    <table cellpadding="6" cellspacing="0" border="1" style="border-collapse:collapse">
      <tr><td><strong>Họ tên</strong></td><td>${escape(lead.name)}</td></tr>
      <tr><td><strong>SĐT</strong></td><td>${escape(lead.phone)}</td></tr>
      <tr><td><strong>Email</strong></td><td>${escape(lead.email ?? "")}</td></tr>
      <tr><td><strong>Xe quan tâm</strong></td><td>${escape(lead.vehicleName ?? "")}</td></tr>
      <tr><td><strong>Lời nhắn</strong></td><td>${escape(lead.message ?? "")}</td></tr>
    </table>
  `;
  await transport.sendMail({
    from: process.env.MAIL_FROM ?? "noreply@example.vn",
    to,
    subject: `[VFXM] ${sourceLabel}: ${lead.name} - ${lead.phone}`,
    html,
  });
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
  );
}
