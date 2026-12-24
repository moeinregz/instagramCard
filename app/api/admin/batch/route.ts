import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { getDb } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;
  try {
    const body = await req.json();
    const count = Number(body.count);
    if (!Number.isInteger(count) || count < 1 || count > 1000) {
      return NextResponse.json({ error: "تعداد باید بین ۱ تا ۱۰۰۰ باشد." }, { status: 400 });
    }
    const base = (process.env.NEXT_PUBLIC_BASE_URL || new URL(req.url).origin).replace(/\/+$/, "");
    const db = await getDb();
    const cards = db.collection("cards");
    const counter = db.collection<{ _id: string; seq: number }>("counters");
    const existing = await cards.countDocuments({ code: { $regex: /^CARD-\d{5}$/ } });
    await counter.updateOne({ _id: "card-sequence" }, { $setOnInsert: { seq: existing } }, { upsert: true });
    const created: Array<{ code: string; qrDataUrl: string; url: string }> = [];

    for (let i = 0; i < count; i++) {
      await counter.updateOne({ _id: "card-sequence" }, { $inc: { seq: 1 } });
      const sequence = await counter.findOne({ _id: "card-sequence" });
      const code = `CARD-${String(sequence?.seq || existing + i + 1).padStart(5, "0")}`;
      const url = `${base}/api/q/${code}`;
      await cards.insertOne({ code, status: "inactive", createdAt: new Date(), updatedAt: new Date() });
      const qrDataUrl = await QRCode.toDataURL(url, { errorCorrectionLevel: "H", margin: 2, width: 420 });
      created.push({ code, qrDataUrl, url });
    }
    return NextResponse.json({
      success: true,
      count: created.length,
      note: "شناسه‌ها به شکل CARD-00001 ساخته می‌شوند. کد فعال‌سازی هنگام اولین اسکن تولید می‌شود و ۵ دقیقه اعتبار دارد.",
      cards: created
    });
  } catch (error) {
    console.error("Batch creation failed", error);
    return NextResponse.json({ error: "ساخت دسته کارت‌ها انجام نشد. تنظیمات دیتابیس و دامنه را بررسی کن." }, { status: 500 });
  }
}
