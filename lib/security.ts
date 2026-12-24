import crypto from "crypto";

export function hashActivationCode(code: string): string {
  const pepper = process.env.ACTIVATION_CODE_PEPPER || process.env.ADMIN_TOKEN || "dev-only-change-me";
  return crypto.createHmac("sha256", pepper).update(code.trim()).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

export function normalizeInstagramUrl(input: string): string | null {
  let raw = input.trim();
  if (!raw) return null;
  if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host !== "instagram.com" && host !== "instagr.am") return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (!parts.length) return null;
    const reserved = ["accounts", "explore", "reels", "direct", "about", "developer"];
    if (reserved.includes(parts[0].toLowerCase())) return null;
    // Keep only the profile path; discard query strings and tracking params.
    return `https://www.instagram.com/${encodeURIComponent(decodeURIComponent(parts[0]))}/`;
  } catch {
    return null;
  }
}
