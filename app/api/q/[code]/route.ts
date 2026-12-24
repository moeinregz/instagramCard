import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, context: { params: { code: string } }) {
  const code = String(context.params.code || "").trim().toUpperCase();
  if (!/^[A-Z0-9-]{3,40}$/.test(code)) return NextResponse.redirect(new URL("/?status=invalid", req.url));
  try {
    const db = await getDb();
    const card = await db.collection("cards").findOne({ code, status: "active" }, { projection: { instagramUrl: 1 } });
    if (!card?.instagramUrl) return NextResponse.redirect(new URL("/?status=inactive", req.url));
    // Record a lightweight scan event. Avoid storing IP addresses or other personal data.
    await db.collection("scans").insertOne({ cardCode: code, scannedAt: new Date(), userAgent: req.headers.get("user-agent")?.slice(0, 250) || null });
    return NextResponse.redirect(card.instagramUrl, 302);
  } catch (error) {
    console.error("QR redirect failed", error);
    return NextResponse.redirect(new URL("/?status=error", req.url));
  }
}
