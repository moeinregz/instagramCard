import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { hashActivationCode } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, context: { params: { code: string } }) {
  const code = String(context.params.code || "").trim().toUpperCase();
  if (!/^CARD-\d{5}$/.test(code)) return NextResponse.redirect(new URL("/?status=invalid", req.url));
  try {
    const db = await getDb();
    const cards = db.collection("cards");
    const card = await cards.findOne({ code }, { projection: { status: 1, instagramUrl: 1 } });
    if (!card) return NextResponse.redirect(new URL("/?status=invalid", req.url));

    if (card.status === "active" && card.instagramUrl) {
      await db.collection("scans").insertOne({ cardCode: code, scannedAt: new Date(), userAgent: req.headers.get("user-agent")?.slice(0, 250) || null });
      return NextResponse.redirect(card.instagramUrl, 302);
    }

    // An inactive card gets a fresh, short-lived activation credential on scan.
    const activationCode = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    const updated = await cards.updateOne(
      { code, status: "inactive" },
      { $set: { activationCodeHash: hashActivationCode(activationCode), activationCodeExpiresAt: expiresAt, updatedAt: new Date() } }
    );
    if (updated.matchedCount !== 1) {
      const latest = await cards.findOne({ code, status: "active" }, { projection: { instagramUrl: 1 } });
      if (latest?.instagramUrl) return NextResponse.redirect(latest.instagramUrl, 302);
      return NextResponse.redirect(new URL("/?status=try-again", req.url));
    }

    const destination = new URL("/", req.url);
    destination.searchParams.set("card", code);
    destination.searchParams.set("activate", "1");
    const response = NextResponse.redirect(destination, 302);
    response.cookies.set("card_activation", `${code}.${activationCode}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 300
    });
    return response;
  } catch (error) {
    console.error("QR redirect failed", error);
    return NextResponse.redirect(new URL("/?status=error", req.url));
  }
}
