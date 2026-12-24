import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { hashActivationCode, normalizeInstagramUrl } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const instagram = normalizeInstagramUrl(String(body.instagram || ""));
    if (!/^CARD-\d{5}$/.test(code)) return NextResponse.json({ error: "شناسه کارت معتبر نیست؛ QR را دوباره اسکن کن." }, { status: 400 });
    if (!instagram) return NextResponse.json({ error: "فقط آیدی اینستاگرام را وارد کن؛ مثلاً @regzly یا regzly" }, { status: 400 });

    const cookie = req.cookies.get("card_activation")?.value || "";
    const [cookieCard, activationCode] = cookie.split(".");
    if (cookieCard !== code || !/^\d{6}$/.test(activationCode || "")) {
      return NextResponse.json({ error: "مهلت فعال‌سازی تمام شده. QR کارت را دوباره اسکن کن." }, { status: 401 });
    }

    const db = await getDb();
    const cards = db.collection("cards");
    const card = await cards.findOne({ code, status: "inactive" });
    if (!card) return NextResponse.json({ error: "این کارت پیدا نشد یا قبلاً فعال شده است." }, { status: 409 });
    if (!card.activationCodeExpiresAt || new Date(card.activationCodeExpiresAt).getTime() <= Date.now()) {
      return NextResponse.json({ error: "کد فعال‌سازی منقضی شده. QR کارت را دوباره اسکن کن." }, { status: 401 });
    }
    if (card.activationCodeHash !== hashActivationCode(activationCode)) {
      return NextResponse.json({ error: "نشست فعال‌سازی معتبر نیست. QR کارت را دوباره اسکن کن." }, { status: 403 });
    }

    const result = await cards.updateOne(
      { _id: card._id, status: "inactive", activationCodeHash: hashActivationCode(activationCode), activationCodeExpiresAt: { $gt: new Date() } },
      { $set: { status: "active", instagramUrl: instagram, activatedAt: new Date(), updatedAt: new Date() }, $unset: { activationCodeHash: "", activationCodeExpiresAt: "" } }
    );
    if (result.modifiedCount !== 1) return NextResponse.json({ error: "کد فعال‌سازی منقضی شده یا کارت هم‌زمان فعال شده است." }, { status: 409 });
    const response = NextResponse.json({ success: true, instagramUrl: instagram });
    response.cookies.set("card_activation", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
    return response;
  } catch (error) {
    console.error("Activation failed", error);
    return NextResponse.json({ error: "خطای سرور. تنظیمات دیتابیس را بررسی کن." }, { status: 500 });
  }
}
