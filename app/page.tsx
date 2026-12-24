"use client";

import { FormEvent, useEffect, useState } from "react";

type Notice = { type: "ok" | "err"; text: string } | null;

function CheckIcon() {
  return <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#ADC7E9"/><path d="m13 24 7 7 15-16" fill="none" stroke="#131D38" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function WalletIcon() {
  return <svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="16" width="48" height="36" rx="8" fill="#ADC7E9" stroke="#131D38" strokeWidth="3"/><path d="M8 24h48" stroke="#131D38" strokeWidth="3"/><path d="M40 34h16v12H40a6 6 0 0 1 0-12Z" fill="#FFC20D" stroke="#131D38" strokeWidth="3"/><circle cx="43" cy="40" r="1.8" fill="#131D38"/></svg>;
}
function TimerIcon() {
  return <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="35" r="22" fill="#ADC7E9" stroke="#131D38" strokeWidth="3"/><path d="M25 7h14M32 7v6M47 17l5-5" fill="none" stroke="#131D38" strokeWidth="3.5" strokeLinecap="round"/><path d="M32 22v14l10 6" fill="none" stroke="#131D38" strokeWidth="4" strokeLinecap="round"/><path d="m22 35 7 7 13-15" fill="none" stroke="#FFC20D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function Home() {
  const [code, setCode] = useState("");
  const [instagram, setInstagram] = useState("");
  const [busy, setBusy] = useState(false);
  const [activationMode, setActivationMode] = useState(false);
  const [message, setMessage] = useState<Notice>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const card = params.get("card") || "";
    setCode(card);
    setActivationMode(params.get("activate") === "1" && /^CARD-\d{5}$/.test(card));
    const status = params.get("status");
    if (status === "inactive") setMessage({ type: "err", text: "این کارت هنوز فعال نشده؛ QR را دوباره اسکن کن." });
    if (status === "invalid") setMessage({ type: "err", text: "شناسه کارت معتبر نیست." });
    if (status === "error") setMessage({ type: "err", text: "سرور نتوانست کارت را بررسی کند. تنظیمات دیتابیس را بررسی کن و دوباره QR را اسکن کن." });
    if (status === "try-again") setMessage({ type: "err", text: "لطفاً QR کارت را دوباره اسکن کن." });
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage(null);
    try {
      const res = await fetch("/api/activate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, instagram }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فعال‌سازی انجام نشد.");
      setMessage({ type: "ok", text: "کارت با موفقیت فعال شد! از این به بعد هر اسکن مستقیماً به پیج اینستاگرامت می‌رود." });
      setActivationMode(false); window.history.replaceState({}, "", "/");
    } catch (err) { setMessage({ type: "err", text: err instanceof Error ? err.message : "خطای نامشخص" }); }
    finally { setBusy(false); }
  }

  if (activationMode) return <main className="activationPage"><div className="activationWrap">
    <header className="activationTop"><a href="/" className="miniBrand"><span className="miniMark">پ</span><span>پیکاسو <b>کارت</b></span></a><span className="activationTag">فعال‌سازی</span></header>
    <section className="activationHero"><span className="eyebrow">PIKASO CARD</span><h1>پیجت رو وصل کن<span>.</span></h1></section>
    <form className="panel" onSubmit={submit}><h2>فعال‌سازی کارت</h2><p className="sub">شناسه کارت: <strong>{code}</strong></p><label className="field" htmlFor="instagram">آیدی اینستاگرام</label><input className="input" id="instagram" value={instagram} onChange={e=>setInstagram(e.target.value)} placeholder="مثلاً regzly یا @regzly" required maxLength={100} autoCapitalize="none" autoCorrect="off"/><p className="sub inputHint">فقط آیدی پیج رو وارد کن.</p><button className="btn" disabled={busy || !code}>{busy ? "در حال فعال‌سازی..." : "فعال‌سازی کارت ←"}</button>{message && <div role="status" className={`notice ${message.type}`}>{message.text}</div>}</form>
  </div></main>;

  return <main className="landing">
    <nav className="nav"><a href="/" className="brand"><span className="brandmark">پ</span><span>پیکاسو <b>کارت</b></span></a><span className="navChip">کارت هوشمند اینستاگرام</span></nav>
    <section className="landingHero">
      <div className="heroCopy">
        <p className="heroKicker">کارت هوشمند کسب‌وکار تو</p>
        <h1 className="brandTitle">یه اسکن،<br/><span>یه ارتباط.</span></h1>
        <div className="featureGrid">
          <div className="landingFeature"><div className="featureTop"><WalletIcon/><CheckIcon/></div><strong>کم‌هزینه و اقتصادی</strong><span className="featureNote">مناسب برای هر کسب‌وکار</span></div>
          <div className="landingFeature"><div className="featureTop"><TimerIcon/><CheckIcon/></div><strong>فعال‌سازی ۵ دقیقه‌ای</strong><span className="featureNote">ساده و سریع</span></div>
        </div>
        <a className="startButton" href="#steps"><span>شروع کن</span><span className="buttonArrow">←</span></a>
        {message && <div role="status" className={`notice ${message.type}`}>{message.text}</div>}
      </div>
      <div className="cardStage" aria-label="نمونه کارت پیکاسو کارت">
        <div className="productPhoto"><img src="/instagram-card.webp" alt="کارت اینستاگرام با طراحی رنگی"/><div className="photoQR" aria-hidden="true"><svg viewBox="0 0 21 21"><rect width="21" height="21" fill="#fff"/>{Array.from({length:21},(_,y)=>Array.from({length:21},(_,x)=>{const finder=(x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13);const fx=x<7?x:x>13?x-14:x;const fy=y<7?y:y>13?y-14:y;const dark=(finder&&(fx===0||fx===6||fy===0||fy===6||(fx>=2&&fx<=4&&fy>=2&&fy<=4))||(!finder&&((x*y+x+y*3)%7<3||((x+2*y)%11===0)));return dark?<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#131D38"/>:null}))}</svg></div></div>
      </div>
    </section>
    <section className="stepsSection" id="steps"><div className="stepsHeading"><span>از اینجا شروع می‌شه</span><h2>سه قدم تا اتصال</h2></div><div className="routeSteps"><div className="routeLine" aria-hidden="true"/><div className="step"><span className="stepNumber">۱</span><b>ثبت سفارش</b></div><div className="step"><span className="stepNumber">۲</span><b>دریافت کارت</b></div><div className="step"><span className="stepNumber">۳</span><b>اتصال اینستاگرام</b></div></div></section>
  </main>;
}
