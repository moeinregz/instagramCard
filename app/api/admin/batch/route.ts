import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { getDb } from "@/lib/mongodb";
import { hashActivationCode } from "@/lib/security";
import { requireAdmin } from "@/lib/admin";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;
  try {
    const body = await req.json();
    const count = Number(body.count);
    const prefix = String(body.prefix || "CARD").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12) || "CARD";
    if (!Number.isInteger(count) || count < 1 || count > 1000) {
      return NextResponse.json({ error: "تعداد باید بین ۱ تا ۱۰۰۰ باشد." }, { status: 400 });
    }
    const base = (process.env.NEXT_PUBLIC_BASE_URL || new URL(req.url).origin).replace(/\/+$/, "");
    const db = await getDb();
    const cards = db.collection("cards");
    const created: Array<{ code: string; activationCode: string; qrDataUrl: string; url: string }> = [];

    for (let i = 0; i < count; i++) {
      const code = `${prefix}-${crypto.randomBytes(3).toString("hex").toUpperCase()}-${Date.now().toString(36).toUpperCase().slice(-4)}-${String(i + 1).padStart(4, "0")}`;
      const activationCode = crypto.randomBytes(8).toString("hex").toUpperCase();
      const url = `${base}/api/q/${encodeURIComponent(code)}`;
      const doc = {
        code,
        status: "inactive",
        activationCodeHash: hashActivationCode(activationCode),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      try {
        await cards.insertOne(doc);
      } catch {
        i--; continue;
      }
      const qrDataUrl = await QRCode.toDataURL(url, { errorCorrectionLevel: "H", margin: 2, width: 420 });
      created.push({ code, activationCode, qrDataUrl, url });
    }
    return NextResponse.json({
      success: true,
      count: created.length,
      note: "کدهای فعال‌سازی فقط همین بار نمایش داده می‌شوند؛ فایل خروجی را محرمانه نگه دارید.",
      cards: created
    });
  } catch (error) {
    console.error("Batch creation failed", error);
    return NextResponse.json({ error: "ساخت دسته کارت‌ها انجام نشد. تنظیمات دیتابیس و دامنه را بررسی کن." }, { status: 500 });
  }
}
