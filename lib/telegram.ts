import { logger } from "./logger";

type LeadPayload = {
  name: string;
  phone: string;
  email?: string | null;
  message?: string | null;
  vehicleName?: string | null;
  source: string;
};

export async function sendTelegramLead(chatId: string, lead: LeadPayload): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !chatId) {
    logger.warn("Telegram chưa cấu hình, bỏ qua gửi");
    return;
  }
  const sourceLabel = lead.source === "test-drive" ? "🚗 Lái thử" : "📩 Liên hệ";
  const lines = [
    `*${sourceLabel} mới*`,
    `👤 ${lead.name}`,
    `📞 ${lead.phone}`,
    lead.email ? `✉️ ${lead.email}` : null,
    lead.vehicleName ? `🛵 ${lead.vehicleName}` : null,
    lead.message ? `💬 ${lead.message}` : null,
  ].filter(Boolean);

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines.join("\n"),
      parse_mode: "Markdown",
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Telegram ${res.status}: ${body}`);
  }
}
