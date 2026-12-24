import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;
  try {
    const db = await getDb();
    const [total, active, inactive, scans] = await Promise.all([
      db.collection("cards").countDocuments({}),
      db.collection("cards").countDocuments({ status: "active" }),
      db.collection("cards").countDocuments({ status: "inactive" }),
      db.collection("scans").countDocuments({})
    ]);
    return NextResponse.json({ total, active, inactive, scans });
  } catch {
    return NextResponse.json({ error: "دریافت آمار ناموفق بود." }, { status: 500 });
  }
}
