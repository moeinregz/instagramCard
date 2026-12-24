"use client";

import { FormEvent, useEffect, useState } from "react";

type Notice = { type: "ok" | "err"; text: string } | null;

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
    e.preventDefault();
    setBusy(true); setMessage(null);
    try {
      const res = await fetch("/api/activate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, instagram }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فعال‌سازی انجام نشد.");
      setMessage({ type: "ok", text: "کارت با موفقیت فعال شد! از این به بعد هر اسکن مستقیماً به پیج اینستاگرامت می‌رود." });
      setActivationMode(false);
      window.history.replaceState({}, "", "/");
    } catch (err) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "خطای نامشخص" });
    } finally { setBusy(false); }
  }

  if (activationMode) return <main className="activationPage"><div className="activationWrap">
    <header className="activationTop"><a href="/" className="miniBrand"><span className="miniMark">پ</span><span>پیکاسو <b>کارت</b></span></a><span className="activationTag">فعال‌سازی</span></header>
    <section className="activationHero"><span className="eyebrow">PIKASO CARD</span><h1>پیجت رو وصل کن<span>.</span></h1></section>
    <form className="panel" onSubmit={submit}>
      <h2>فعال‌سازی کارت</h2>
      <p className="sub">شناسه کارت: <strong>{code}</strong></p>
      <label className="field" htmlFor="instagram">آیدی اینستاگرام</label>
      <input className="input" id="instagram" value={instagram} onChange={e=>setInstagram(e.target.value)} placeholder="مثلاً regzly یا @regzly" required maxLength={100} autoCapitalize="none" autoCorrect="off" />
      <p className="sub inputHint">فقط آیدی پیج رو وارد کن.</p>
      <button className="btn" disabled={busy || !code}>{busy ? "در حال فعال‌سازی..." : "فعال‌سازی کارت ←"}</button>
      {message && <div role="status" className={`notice ${message.type}`}>{message.text}</div>}
    </form>
  </div></main>;

  return <main className="landing">
    <nav className="nav"><a href="/" className="brand"><span className="brandmark">پ</span><span>پیکاسو <b>کارت</b></span></a><span className="navChip">کارت هوشمند اینستاگرام</span></nav>
    <section className="landingHero">
      <div className="heroCopy">
        <h1 className="brandTitle">یک اسکن،<br/><span>یک ارتباط.</span></h1>
        <div className="featureGrid">
          <div className="landingFeature"><span className="featureIndex">۰۱</span><strong>کم‌هزینه و اقتصادی</strong><span className="featureArrow">↗</span></div>
          <div className="landingFeature"><span className="featureIndex">۰۲</span><strong>فعال‌سازی ۵ دقیقه‌ای</strong><span className="featureArrow">↗</span></div>
        </div>
        <a className="startButton" href="#steps"><span>شروع کن</span><span className="buttonArrow">←</span></a>
        {message && <div role="status" className={`notice ${message.type}`}>{message.text}</div>}
      </div>
      <div className="cardStage" aria-label="نمای کارت پیکاسو کارت">
        <div className="productCard"><div className="productCardTop"><span className="productLogo">پ.</span><span className="productLabel">SCAN ME</span></div><div className="productCopy"><strong>یه اسکن،<br/>یه ارتباط.</strong></div><div className="fakeQR" aria-hidden="true"><svg viewBox="0 0 21 21" role="img"><rect width="21" height="21" fill="#fff"/>{Array.from({length:21},(_,y)=>Array.from({length:21},(_,x)=>{const finder=(x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13);const fx=x<7?x:x>13?x-14:x;const fy=y<7?y:y>13?y-14:y;const finderDark=finder&&(fx===0||fx===6||fy===0||fy===6||(fx>=2&&fx<=4&&fy>=2&&fy<=4));const dark=finderDark||(!finder&&((x*y+x+y*3)%7<3||((x+2*y)%11===0)));return dark?<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#111"/>:null}))}</svg></div><div className="productCardBottom"><span>پیکاسو کارت</span><span className="bottomArrow">↗</span></div></div>
      </div>
    </section>
    <section className="stepsSection" id="steps"><h2>چطور کار می‌کنه؟</h2><div className="stepsGrid"><div className="step"><span className="stepNumber">۰۱</span><b>ثبت سفارش</b></div><div className="step"><span className="stepNumber">۰۲</span><b>دریافت کارت</b></div><div className="step"><span className="stepNumber">۰۳</span><b>اتصال اینستاگرام</b></div></div></section>
  </main>;
}
