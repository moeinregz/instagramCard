"use client";

import { FormEvent, useEffect, useState } from "react";

type Notice = { type: "ok" | "err"; text: string } | null;

function CheckIcon() {
  return <svg className="checkDraw" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#102b1d" stroke="#35c879" strokeWidth="1.5"/><path d="m13 24 7 7 15-16" fill="none" stroke="#55e694" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function BrandMark() {
  return <span className="brandmark" aria-hidden="true"><svg viewBox="0 0 40 40"><rect x="5" y="5" width="12" height="12" rx="3"/><rect x="23" y="5" width="12" height="12" rx="3"/><rect x="5" y="23" width="12" height="12" rx="3"/><path d="M23 23h5v5h7v7H23z"/><rect x="29" y="23" width="6" height="6" rx="1"/><circle cx="11" cy="29" r="2.3" fill="#E5484D"/></svg></span>;
}
function WalletIcon() {
  return <svg className="featureIcon walletIcon" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="walletMetal" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#aeb8c7"/></linearGradient></defs><rect x="7" y="15" width="50" height="38" rx="10" fill="#171b23" stroke="url(#walletMetal)" strokeWidth="2.5"/><path d="M8 25h48" stroke="#d7dce5" strokeWidth="2.5"/><path d="M39 34h18v13H39a6.5 6.5 0 0 1 0-13Z" fill="#9f1730" stroke="#f1a0ad" strokeWidth="1.8"/><circle cx="44" cy="40.5" r="2" fill="#fff"/><path d="M15 15v-3a5 5 0 0 1 5-5h27" fill="none" stroke="#d9e0eb" strokeWidth="2.5" strokeLinecap="round"/></svg>;
}
function TimerIcon() {
  return <svg className="featureIcon timerIcon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="35" r="23" fill="#171b23" stroke="#e8edf5" strokeWidth="2.5"/><path d="M24 6h16M32 6v7M48 17l5-5" fill="none" stroke="#e8edf5" strokeWidth="3.5" strokeLinecap="round"/><path d="M32 21v14l10 6" fill="none" stroke="#f05a72" strokeWidth="3.5" strokeLinecap="round"/><path d="m19 39 5 5 10-11" fill="none" stroke="#55e694" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function Home() {
  const [code, setCode] = useState("");
  const [instagram, setInstagram] = useState("");
  const [busy, setBusy] = useState(false);
  const [activationMode, setActivationMode] = useState(false);
  const [message, setMessage] = useState<Notice>(null);
  const [darkMode, setDarkMode] = useState(true);
  const [themeWipe, setThemeWipe] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("pikaso-card-theme-v2");
    const initialDark = savedTheme ? savedTheme === "dark" : true;
    setDarkMode(initialDark);
    document.documentElement.dataset.theme = initialDark ? "dark" : "light";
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

  function toggleTheme() {
    const nextDark = !darkMode;
    setThemeWipe(true);
    setDarkMode(nextDark);
    document.documentElement.dataset.theme = nextDark ? "dark" : "light";
    window.localStorage.setItem("pikaso-card-theme-v2", nextDark ? "dark" : "light");
    window.setTimeout(() => setThemeWipe(false), 700);
  }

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

  if (activationMode) {
    return (
    <main className="activationPage"><div className="activationWrap">
    <header className="activationTop"><a href="/" className="miniBrand"><BrandMark/><span>پیکاسو <b>کارت</b></span></a><span className="activationTag">فعال‌سازی</span></header>
    <section className="activationHero"><span className="eyebrow">PIKASO CARD</span><h1>پیجت رو وصل کن<span>.</span></h1></section>
    <form className="panel" onSubmit={submit}><h2>فعال‌سازی کارت</h2><p className="sub">شناسه کارت: <strong>{code}</strong></p><label className="field" htmlFor="instagram">آیدی اینستاگرام</label><input className="input" id="instagram" value={instagram} onChange={e=>setInstagram(e.target.value)} placeholder="مثلاً regzly یا @regzly" aria-describedby="instagram-feedback" pattern="^@?[A-Za-z0-9._]{1,30}$" required maxLength={31} autoCapitalize="none" autoCorrect="off"/><p id="instagram-feedback" className="sub inputHint">فقط آیدی پیج رو وارد کن؛ بدون فاصله و لینک.</p><button className="btn" disabled={busy || !code}>{busy ? "در حال فعال‌سازی..." : "فعال‌سازی کارت ←"}</button>{message && <div role="status" className={`notice ${message.type}`}>{message.text}</div>}</form>
  </div></main>
    );
  }

  return <main className={`landing${darkMode ? " theme-dark" : ""}${themeWipe ? " theme-wipe" : ""}`}>
    <div className="watermark" aria-hidden="true">PIKASO</div>
    <nav className="nav"><a href="/" className="brand"><BrandMark/><span>پیکاسو <b>کارت</b></span></a><div className="navActions"><button className="themeToggle" type="button" onClick={toggleTheme} aria-label={darkMode ? "فعال کردن تم روشن" : "فعال کردن تم تاریک"} title={darkMode ? "تم روشن" : "تم تاریک"}><span className="themeGlyph">{darkMode ? "☼" : "☾"}</span><span className="themeLabel">{darkMode ? "روشن" : "تاریک"}</span></button></div></nav>
    <section className="landingHero">
      <div className="heroCopy">
        <div className="titleLockup"><span className="englishBrand" aria-hidden="true">PIKASO CARD</span><h1 className="brandTitle"><span className="decodeLine">یه اسکن،</span><br className="desktopBreak"/><span className="decodeLine accentLine">یه ارتباط.</span></h1></div>
        <p className="heroDescription">کارت رو اسکن کن؛ مستقیم به اینستاگرامت وصل شو.</p>
        <div className="featureGrid">
          <div className="landingFeature"><div className="featureTop"><WalletIcon/><CheckIcon/></div><strong>کم‌هزینه و اقتصادی</strong></div>
          <div className="landingFeature"><div className="featureTop"><TimerIcon/><CheckIcon/></div><strong>فعال‌سازی ۵ دقیقه‌ای</strong></div>
        </div>
        <a className="startButton" href="/order"><span>شروع کن</span><span className="buttonArrow">←</span></a>
        {message && <div role="status" className={`notice toastNotice ${message.type}`}><span>{message.text}</span><button type="button" onClick={() => setMessage(null)} aria-label="بستن پیام">×</button></div>}
      </div>
      <div className="cardStage" aria-label="نمونه کارت پیکاسو کارت">
        <div className="productPhoto"><img src="/instagram-card.webp" alt="کارت پیکاسو روی شیشه مغازه با QR اینستاگرام"/></div>
      </div>
    </section>
    <section className="stepsSection" id="steps"><div className="stepsHeading"><span>ساده و سریع</span><h2>۳ مرحله تا اتصال</h2></div><div className="routeSteps"><div className="routeLine" aria-hidden="true"/><div className="step"><span className="stepNumber">۱</span><b>ثبت سفارش</b></div><div className="step"><span className="stepNumber">۲</span><b>دریافت کارت</b></div><div className="step"><span className="stepNumber">۳</span><b>اتصال اینستاگرام</b></div></div></section>
  </main>;
}
