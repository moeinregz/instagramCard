import { NextRequest, NextResponse } from "next/server";
import { safeEqual } from "@/lib/security";

export function requireAdmin(req: NextRequest): NextResponse | null {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected || expected.length < 24) {
    return NextResponse.json({ error: "ADMIN_TOKEN در تنظیمات سرور تعریف نشده یا کوتاه است." }, { status: 503 });
  }
  const supplied = req.headers.get("x-admin-token") || "";
  if (!supplied || !safeEqual(supplied, expected)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 401 });
  }
  return null;
}
