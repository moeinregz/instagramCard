import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "پیکاسو کارت | PIKASO CARD",
  description: "پیکاسو کارت؛ یه کارت کوچیک برای ارتباط‌های بزرگ‌تر. اتصال سریع مشتری‌ها به اینستاگرام کسب‌وکار شما.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
