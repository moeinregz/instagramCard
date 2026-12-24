import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { hashActivationCode, normalizeInstagramUrl } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const activationCode = String(body.activationCode || "").trim();
    const instagram = normalizeInstagramUrl(String(body.instagram || ""));
    if (!/^[A-Z0-9-]{3,40}$/.test(code)) {
      return NextResponse.json({ error: "شناسه کارت معتبر نیست." }, { status: 400 });
    }
    if (activationCode.length < 6 || activationCode.length > 100) {
      return NextResponse.json({ error: "کد فعال‌سازی معتبر نیست." }, { status: 400 });
    }
    if (!instagram) {
      return NextResponse.json({ error: "لینک معتبر پیج اینستاگرام وارد کن؛ مثلاً instagram.com/yourshop" }, { status: 400 });
    }

    const db = await getDb();
    const cards = db.collection("cards");
    const card = await cards.findOne({ code });
    if (!card) return NextResponse.json({ error: "این کارت در سامانه پیدا نشد." }, { status: 404 });
    if (card.status === "active") return NextResponse.json({ error: "این کارت قبلاً فعال شده است. برای تغییر پیج با پشتیبانی تماس بگیر." }, { status: 409 });
    if (card.activationCodeHash !== hashActivationCode(activationCode)) {
      return NextResponse.json({ error: "کد فعال‌سازی اشتباه است." }, { status: 403 });
    }

    const result = await cards.updateOne(
      { _id: card._id, status: "inactive", activationCodeHash: hashActivationCode(activationCode) },
      { $set: { status: "active", instagramUrl: instagram, activatedAt: new Date(), updatedAt: new Date() }, $unset: { activationCodeHash: "" } }
    );
    if (result.modifiedCount !== 1) {
      return NextResponse.json({ error: "این کارت هم‌زمان فعال شده یا دیگر قابل فعال‌سازی نیست." }, { status: 409 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Activation failed", error);
    return NextResponse.json({ error: "خطای سرور. تنظیمات دیتابیس را بررسی کن." }, { status: 500 });
  }
}
