 "use client";

import { FormEvent, useState } from "react";

export default function Home() {
  const [code, setCode] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [instagram, setInstagram] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setMessage(null);
    try {
      const res = await fetch("/api/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, activationCode, instagram })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فعال‌سازی انجام نشد.");
      setMessage({ type: "ok", text: "کارت با موفقیت فعال شد. از این به بعد اسکن QR، مشتری را به پیج ثبت‌شده هدایت می‌کند." });
      setActivationCode("");
    } catch (err) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "خطای نامشخص" });
    } finally { setBusy(false); }
  }

  return <main className="page"><div className="wrap">
    <header className="topbar">
      <div className="brand"><div className="brandmark">◎</div><span>کارت اینستاگرامی</span></div>
      <span className="pill">فعال‌سازی کارت کسب‌وکار</span>
    </header>
    <section className="hero">
      <span className="eyebrow">کارت شما، راه مستقیم به اینستاگرامتان</span>
      <h1>کارتت رو فعال کن،<br/>مشتری‌ها رو به پیجت برسون</h1>
      <p className="lead">کد روی کارت را وارد کن و لینک پیج اینستاگرامت را ثبت کن. بعد از فعال‌سازی، هرکس QR کارت را اسکن کند مستقیماً وارد پیج کسب‌وکارت می‌شود.</p>
    </section>
    <form className="panel" onSubmit={submit}>
      <h2>فعال‌سازی کارت</h2>
      <p className="sub">اطلاعات را دقیق وارد کن. کد فعال‌سازی محرمانه است و آن را در اختیار دیگران قرار نده.</p>
      <label className="field" htmlFor="card-code">شناسه کارت</label>
      <input className="input" id="card-code" value={code} onChange={e=>setCode(e.target.value.toUpperCase().trim())} placeholder="مثلاً CARD-0001" required maxLength={40} autoCapitalize="characters"/>
      <label className="field" htmlFor="activation-code">کد فعال‌سازی محرمانه</label>
      <input className="input" id="activation-code" value={activationCode} onChange={e=>setActivationCode(e.target.value)} placeholder="کد داخل بسته‌بندی کارت" required minLength={6} maxLength={100} />
      <label className="field" htmlFor="instagram">لینک پیج اینستاگرام</label>
      <input className="input" id="instagram" value={instagram} onChange={e=>setInstagram(e.target.value)} placeholder="https://instagram.com/yourshop" required maxLength={300} />
      <button className="btn" disabled={busy}>{busy ? "در حال بررسی..." : "فعال‌سازی کارت"}</button>
      {message && <div role="status" className={`notice ${message.type}`}>{message.text}</div>}
    </form>
    <section className="features">
      <div className="feature"><div>📱</div><strong>اسکن سریع</strong><span>بدون نیاز به تایپ آیدی پیج</span></div>
      <div className="feature"><div>🔗</div><strong>لینک اختصاصی</strong><span>هر کارت آدرس مخصوص خودش را دارد</span></div>
      <div className="feature"><div>🔒</div><strong>فعال‌سازی امن</strong><span>ثبت پیج فقط با کد محرمانه کارت</span></div>
    </section>
    <footer className="footer">سامانه کارت‌های اختصاصی اینستاگرام</footer>
  </div></main>;
}
