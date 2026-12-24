"use client";

import { FormEvent, useEffect, useState } from "react";

export default function Home() {
  const [code, setCode] = useState("");
  const [instagram, setInstagram] = useState("");
  const [busy, setBusy] = useState(false);
  const [activationMode, setActivationMode] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const card = params.get("card") || "";
    setCode(card);
    setActivationMode(params.get("activate") === "1" && /^CARD-\d{5}$/.test(card));
    const status = params.get("status");
    if (status === "inactive") setMessage({ type: "err", text: "این کارت هنوز فعال نشده؛ QR را دوباره اسکن کن." });
    if (status === "invalid") setMessage({ type: "err", text: "شناسه کارت معتبر نیست." });
    if (status === "error") setMessage({ type: "err", text: "فعلاً امکان بررسی کارت وجود ندارد. دوباره تلاش کن." });
    if (status === "try-again") setMessage({ type: "err", text: "لطفاً QR کارت را دوباره اسکن کن." });
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setMessage(null);
    try {
      const res = await fetch("/api/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, instagram })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فعال‌سازی انجام نشد.");
      setMessage({ type: "ok", text: "کارت با موفقیت فعال شد! از این به بعد هر اسکن، مستقیماً به پیج اینستاگرامت می‌رود." });
      setActivationMode(false);
      window.history.replaceState({}, "", "/");
    } catch (err) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "خطای نامشخص" });
    } finally { setBusy(false); }
  }

  return <main className="page"><div className="wrap">
    <header className="topbar">
      <div className="brand"><div className="brandmark">◎</div><span>کارت اینستاگرامی</span></div>
      <span className="pill">{activationMode ? "فعال‌سازی کارت" : "کارت کسب‌وکار"}</span>
    </header>
    <section className="hero">
      <span className="eyebrow">کارت شما، راه مستقیم به اینستاگرامتان</span>
      <h1>{activationMode ? <>فقط آیدی پیجت رو وارد کن</> : <>مشتری‌ها رو مستقیم<br/>به پیجت برسون</>}</h1>
      <p className="lead">{activationMode ? "این کارت برای اولین بار اسکن شده. آیدی اینستاگرامت را وارد کن تا کارت فعال شود. فرصت فعال‌سازی ۵ دقیقه است؛ اگر تمام شد QR را دوباره اسکن کن." : "برای فعال‌سازی، QR کارت را با دوربین گوشی اسکن کن. بعد از فعال‌سازی، اسکن‌های بعدی مستقیماً به پیج اینستاگرامت می‌روند."}</p>
    </section>
    {activationMode && <form className="panel" onSubmit={submit}>
      <h2>تکمیل فعال‌سازی</h2>
      <p className="sub">شناسه کارت: <strong>{code}</strong> · کد فعال‌سازی به‌صورت خودکار و فقط برای همین اسکن صادر شده و تا ۵ دقیقه اعتبار دارد.</p>
      <label className="field" htmlFor="instagram">آیدی اینستاگرام</label>
      <input className="input" id="instagram" value={instagram} onChange={e=>setInstagram(e.target.value)} placeholder="مثلاً regzly یا @regzly" required maxLength={100} autoCapitalize="none" autoCorrect="off" />
      <p className="sub">نیازی به وارد کردن لینک کامل نیست؛ @ را هم می‌توانی بنویسی یا ننویسی.</p>
      <button className="btn" disabled={busy || !code}>{busy ? "در حال فعال‌سازی..." : "فعال‌سازی کارت"}</button>
      {message && <div role="status" className={`notice ${message.type}`}>{message.text}</div>}
    </form>}
    {!activationMode && message && <div role="status" className={`notice ${message.type}`}>{message.text}</div>}
    <section className="features">
      <div className="feature"><div>📱</div><strong>اسکن سریع</strong><span>بدون نیاز به تایپ آیدی پیج</span></div>
      <div className="feature"><div>🔗</div><strong>لینک اختصاصی</strong><span>هر کارت آدرس مخصوص خودش را دارد</span></div>
      <div className="feature"><div>🔒</div><strong>فعال‌سازی آسان</strong><span>کد موقت ۵ دقیقه‌ای و خودکار</span></div>
    </section>
    <footer className="footer">سامانه کارت‌های اختصاصی اینستاگرام</footer>
  </div></main>;
}
