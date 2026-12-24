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

  if (activationMode) return <main className="activationPage"><div className="activationWrap">
    <header className="activationTop"><a href="/" className="miniBrand"><span className="miniMark">P</span><span>PIKASO <b>CARD</b></span></a><span className="activationTag">فعال‌سازی کارت</span></header>
    <section className="activationHero"><span className="eyebrow">یه اسکن تا اتصال ✦</span><h1>پیجت رو وصل کن!</h1><p className="lead">فقط آیدی اینستاگرامت رو وارد کن؛ کارتت آماده‌ست.</p></section>
    <form className="panel" onSubmit={submit}>
      <h2>فعال‌سازی پیکاسو کارت</h2>
      <p className="sub">شناسه کارت: <strong>{code}</strong><br/>فرصت فعال‌سازی این اسکن ۵ دقیقه است. اگر منقضی شد، QR را دوباره اسکن کن.</p>
      <label className="field" htmlFor="instagram">آیدی اینستاگرام</label>
      <input className="input" id="instagram" value={instagram} onChange={e=>setInstagram(e.target.value)} placeholder="مثلاً regzly یا @regzly" required maxLength={100} autoCapitalize="none" autoCorrect="off" />
      <p className="sub inputHint">نیازی به لینک کامل نیست؛ @ را خودکار حذف می‌کنیم.</p>
      <button className="btn" disabled={busy || !code}>{busy ? "در حال فعال‌سازی..." : "فعال‌سازی کارت ←"}</button>
      {message && <div role="status" className={`notice ${message.type}`}>{message.text}</div>}
    </form>
    <footer className="activationFooter">ساخته‌شده برای ارتباط‌های بیشتر · PIKASO CARD</footer>
  </div></main>;

  return <main className="landing">
    <div className="watermark" aria-hidden="true">PIKASO CARD</div>
    <nav className="nav"><a href="/" className="brand"><span className="brandmark">P</span><span>PIKASO <b>CARD</b></span></a><span className="navChip"><span className="liveDot"/> ارتباط با یک اسکن</span></nav>
    <section className="landingHero">
      <div className="heroCopy">
        <div className="miniEyebrow"><span>✳</span> کارت هوشمند اینستاگرام</div>
        <h1 className="brandTitle">پیکاسو کارت<span className="titlePop">!</span></h1>
        <p className="heroSub">یه کارت کوچیک، برای ارتباط‌های بزرگ‌تر.</p>
        <div className="featureGrid">
          <div className="landingFeature"><span className="featureIcon">↗</span><span>اتصال مستقیم به اینستاگرام</span></div>
          <div className="landingFeature"><span className="featureIcon">⌁</span><span>فعال‌سازی ساده و سریع</span></div>
          <div className="landingFeature"><span className="featureIcon">▦</span><span>QR اختصاصی برای هر کارت</span></div>
          <div className="landingFeature"><span className="featureIcon">∞</span><span>آماده برای استفاده روزمره</span></div>
        </div>
        <a className="startButton" href="/order"><span>شروع کن</span><span className="buttonArrow">←</span></a>
        <div className="trustLine"><span className="trustStars">✳ ✳ ✳</span> راه ساده‌تر برای پیدا کردنت
        </div>
      </div>
      <div className="cardStage" aria-label="نمای کارت پیکاسو کارت">
        <div className="stageOrbit orbitOne"/><div className="stageOrbit orbitTwo"/>
        <div className="spark sparkOne">✳</div><div className="spark sparkTwo">✦</div><div className="spark sparkThree">✳</div>
        <div className="productCard"><div className="productCardTop"><span className="productLogo">P.</span><span className="productLabel">SCAN ME</span></div><div className="productCopy"><strong>یه اسکن،<br/>یه ارتباط.</strong><span>ما رو تو اینستاگرام دنبال کن</span></div><div className="fakeQR" aria-hidden="true"><svg viewBox="0 0 21 21" role="img"><rect width="21" height="21" fill="#fff"/>{Array.from({length:21},(_,y)=>Array.from({length:21},(_,x)=>{const finder=(x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13);const inFinder=(x<7&&y<7)||(x>13&&y<7)||(x<7&&y>13);const fx=x<7?x:x>13?x-14:x;const fy=y<7?y:y>13?y-14:y;const finderDark=finder&&(fx===0||fx===6||fy===0||fy===6||(fx>=2&&fx<=4&&fy>=2&&fy<=4));const dark=finderDark||(!inFinder&&((x*y+x+y*3)%7<3||((x+2*y)%11===0)));return dark?<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#111"/>:null}))}</svg></div><div className="productCardBottom"><span>PIKASO CARD</span><span className="bottomArrow">↗</span></div></div>
        <div className="floatingNote"><span className="noteIcon">✓</span><span><b>ساده و سریع</b><small>فقط اسکن کن!</small></span></div>
      </div>
    </section>
    <section className="stepsSection" id="steps"><div className="stepsHeading"><span>از اینجا شروع می‌شه</span><b>۳ قدم تا استفاده</b></div><div className="stepsGrid"><div className="step"><span className="stepNumber">01</span><div><b>ثبت سفارش</b><p>کارت مناسب کسب‌وکارت رو سفارش بده.</p></div></div><div className="step"><span className="stepNumber">02</span><div><b>دریافت QR کد</b><p>کارت اختصاصی خودت رو دریافت کن.</p></div></div><div className="step"><span className="stepNumber">03</span><div><b>تنظیم و استفاده</b><p>آیدی اینستاگرامت رو ثبت کن و آماده‌ای!</p></div></div></div></section>
    <footer className="landingFooter"><span className="footerBrand">PIKASO CARD</span><span>یک اسکن تا ارتباط بیشتر.</span></footer>
  </main>;
}
