import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;
  try {
    const db = await getDb();
    const items = await db.collection("cards").find({}, {
      projection: { _id: 0, code: 1, status: 1, instagramUrl: 1, createdAt: 1, updatedAt: 1 }
    }).sort({ createdAt: -1 }).limit(5000).toArray();
    return NextResponse.json({ cards: items });
  } catch {
    return NextResponse.json({ error: "دریافت فهرست کارت‌ها ناموفق بود." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;
  try {
    const body = await req.json();
    const db = await getDb();
    const cards = db.collection("cards");
    if (body.all === true) {
      if (body.confirmation !== "DELETE ALL CARDS") {
        return NextResponse.json({ error: "برای حذف همه کارت‌ها تأیید معتبر لازم است." }, { status: 400 });
      }
      const existing = await cards.find({}, { projection: { code: 1 } }).toArray();
      const codes = existing.map((c) => c.code).filter((code): code is string => typeof code === "string");
      const [deleted] = await Promise.all([
        cards.deleteMany({}),
        db.collection("scans").deleteMany({ cardCode: { $in: codes } }),
        db.collection("activationAttempts").deleteMany({ cardCode: { $in: codes } })
      ]);
      await db.collection<{ _id: string; seq?: number }>("counters").deleteOne({ _id: "card-sequence" });
      return NextResponse.json({ success: true, deletedCount: deleted.deletedCount, message: `${deleted.deletedCount} کارت حذف شد. شمارنده برای شروع مجدد آماده است.` });
    }
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(code)) {
      return NextResponse.json({ error: "شناسه کارت معتبر نیست." }, { status: 400 });
    }
    const result = await cards.deleteOne({ code });
    if (!result.deletedCount) return NextResponse.json({ error: "کارت پیدا نشد یا قبلاً حذف شده است." }, { status: 404 });
    await Promise.all([
      db.collection("scans").deleteMany({ cardCode: code }),
      db.collection("activationAttempts").deleteMany({ cardCode: code })
    ]);
    return NextResponse.json({ success: true, deletedCount: 1, message: `کارت ${code} حذف شد.` });
  } catch {
    return NextResponse.json({ error: "حذف کارت انجام نشد. اتصال دیتابیس را بررسی کن." }, { status: 500 });
  }
}
