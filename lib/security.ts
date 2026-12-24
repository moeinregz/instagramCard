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
  let username = input.trim().replace(/^@+/, "");
  // Accept a username only, not a full URL. Do not silently accept spaces or path fragments.
  if (!/^[A-Za-z0-9._]{1,30}$/.test(username)) return null;
  if (username.startsWith(".") || username.endsWith(".") || username.includes("..")) return null;
  const reserved = ["accounts", "explore", "reels", "direct", "about", "developer", "stories"];
  if (reserved.includes(username.toLowerCase())) return null;
  return `https://instagram.com/${username}`;
}
