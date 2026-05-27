import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { leadInputSchema } from "@/lib/zod/leads";
import { checkRateLimit } from "@/lib/ratelimit";
import { sendLeadEmail } from "@/lib/mailer";
import { sendTelegramLead } from "@/lib/telegram";
import { logger } from "@/lib/logger";

const RATE_MAX = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;

function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = leadInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Dữ liệu không hợp lệ",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }
  const data = parsed.data;

  // Honeypot — bot điền field "website" → trả thành công giả, không lưu
  if (data.website && data.website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`leads:${ip}`, RATE_MAX, RATE_WINDOW_MS);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Bạn gửi quá nhiều lần. Vui lòng thử lại sau." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(rl.retryAfterMs / 1000)) },
      },
    );
  }

  // Snapshot tên xe để tránh mất khi xe bị xoá
  let vehicleName: string | null = null;
  let vehicleId: string | null = null;
  if (data.vehicleId) {
    try {
      const v = await prisma.vehicle.findUnique({
        where: { id: data.vehicleId },
        select: { id: true, name: true },
      });
      if (v) {
        vehicleId = v.id;
        vehicleName = v.name;
      }
    } catch (err) {
      logger.error({ err }, "Không tra cứu được xe");
    }
  }

  let lead;
  try {
    lead = await prisma.lead.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        message: data.message || null,
        vehicleId,
        vehicleName,
        source: data.source,
      },
    });
  } catch (err) {
    logger.error({ err }, "Không lưu được lead");
    return NextResponse.json({ error: "Đã có lỗi xảy ra" }, { status: 500 });
  }

  // Notify song song, không chặn response
  const notifyEmail = (await getSettingSafe("notify_email")) ?? process.env.MAIL_FROM ?? "";
  const chatId = (await getSettingSafe("telegram_chat_id")) ?? "";

  await Promise.allSettled([
    notifyEmail
      ? sendLeadEmail(notifyEmail, {
          name: lead.name,
          phone: lead.phone,
          email: lead.email,
          message: lead.message,
          vehicleName: lead.vehicleName,
          source: lead.source,
        }).catch((err) => logger.error({ err }, "Email lead lỗi"))
      : Promise.resolve(),
    chatId
      ? sendTelegramLead(chatId, {
          name: lead.name,
          phone: lead.phone,
          email: lead.email,
          message: lead.message,
          vehicleName: lead.vehicleName,
          source: lead.source,
        }).catch((err) => logger.error({ err }, "Telegram lead lỗi"))
      : Promise.resolve(),
  ]);

  return NextResponse.json({ ok: true });
}

async function getSettingSafe(key: string): Promise<string | null> {
  try {
    const row = await prisma.setting.findUnique({ where: { key } });
    return row?.value ?? null;
  } catch {
    return null;
  }
}
