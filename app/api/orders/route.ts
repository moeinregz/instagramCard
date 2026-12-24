import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const instagram = typeof body.instagram === "string" ? body.instagram.trim().replace(/^@/, "") : "";
    const quantity = Number(body.quantity);
    if (name.length < 2 || name.length > 100) return NextResponse.json({ error: "نام را به‌درستی وارد کن." }, { status: 400 });
    if (!/^[+0-9۰-۹ ()-]{8,20}$/.test(phone)) return NextResponse.json({ error: "شماره تماس معتبر وارد کن." }, { status: 400 });
    if (![1, 2, 5, 10, 20, 50].includes(quantity)) return NextResponse.json({ error: "تعداد انتخاب‌شده معتبر نیست." }, { status: 400 });
    if (instagram && !/^[a-zA-Z0-9._]{1,30}$/.test(instagram)) return NextResponse.json({ error: "آیدی اینستاگرام معتبر نیست." }, { status: 400 });
    const db = await getDb();
    await db.collection("orders").insertOne({ name, phone, quantity, instagram, status: "new", createdAt: new Date() });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Order submission failed", error);
    return NextResponse.json({ error: "ثبت سفارش به مشکل خورد. اتصال دیتابیس را بررسی کن و دوباره تلاش کن." }, { status: 500 });
  }
}
