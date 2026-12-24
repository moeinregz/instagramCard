 "use client";

import { useState } from "react";

type Card = { code: string; activationCode: string; qrDataUrl: string; url: string };
export default function AdminPage() {
  const [token, setToken] = useState("");
  const [count, setCount] = useState("1000");
  const [prefix, setPrefix] = useState("CARD");
  const [busy, setBusy] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState<{total:number;active:number;inactive:number;scans:number}|null>(null);

  async function createBatch() {
    setBusy(true); setMessage(""); setCards([]);
    try {
      const res = await fetch("/api/admin/batch", { method:"POST", headers:{"Content-Type":"application/json","x-admin-token":token}, body:JSON.stringify({count:Number(count),prefix}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا");
      setCards(data.cards); setMessage(`${data.count} کارت ساخته شد. کدهای فعال‌سازی را همین حالا ذخیره کن؛ بعداً قابل بازیابی نیستند.`);
    } catch(e) { setMessage(e instanceof Error ? e.message : "خطای نامشخص"); }
    finally { setBusy(false); }
  }
  async function loadStats() {
    setMessage("");
    try {
      const res = await fetch("/api/admin/stats", {headers:{"x-admin-token":token}});
      const data = await res.json();
      if(!res.ok) throw new Error(data.error || "خطا");
      setStats(data);
    } catch(e) { setMessage(e instanceof Error ? e.message : "خطای نامشخص"); }
  }
  function downloadCsv() {
    const rows = [["card_code","activation_code","qr_url"], ...cards.map(c=>[c.code,c.activationCode,c.url])];
    const csv = "\uFEFF" + rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\r\n");
    const blob = new Blob([csv],{type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href=url; a.download="card-activation-codes.csv"; a.click(); URL.revokeObjectURL(url);
  }
  function downloadQrZip() {
    // Individual QR data URLs are included in a JSON manifest; the printer can use these images or a design workflow.
    const manifest = cards.map(c=>({code:c.code,url:c.url,qrDataUrl:c.qrDataUrl}));
    const blob = new Blob([JSON.stringify(manifest,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="qr-codes-manifest.json"; a.click(); URL.revokeObjectURL(url);
  }

  return <main className="page"><div className="wrap admin">
    <header className="topbar"><div className="brand"><div className="brandmark">◎</div><span>مدیریت کارت‌ها</span></div><a className="pill" href="/">صفحه فعال‌سازی</a></header>
    <section className="hero"><span className="eyebrow">پنل مدیریت خصوصی</span><h1>مدیریت و تولید QR</h1><p className="lead">این صفحه باید فقط در اختیار مدیر باشد. توکن مدیریت را در مرورگر عمومی یا سیستم چاپخانه وارد نکن.</p></section>
    <div className="adminCard">
      <label className="field" htmlFor="admin-token">توکن مدیریت (ADMIN_TOKEN)</label>
      <input className="input" id="admin-token" value={token} onChange={e=>setToken(e.target.value)} placeholder="توکن محرمانه‌ای که در Vercel تنظیم کرده‌ای" type="password" autoComplete="current-password"/>
      <button className="btn" onClick={loadStats}>دریافت آمار کارت‌ها</button>
      {stats && <div className="features">
        <div className="feature"><strong>{stats.total}</strong><span>کل کارت‌ها</span></div><div className="feature"><strong>{stats.active}</strong><span>فعال</span></div><div className="feature"><strong>{stats.scans}</strong><span>اسکن ثبت‌شده</span></div>
      </div>}
    </div>
    <div className="adminGrid" style={{marginTop:16}}>
      <section className="adminCard"><h2>ساخت دسته کارت‌ها</h2><p>هر کارت شناسه و کد فعال‌سازی محرمانه جداگانه می‌گیرد. کدها فقط در خروجی همین مرحله نشان داده می‌شوند.</p>
        <label className="field" htmlFor="prefix">پیشوند شناسه</label><input id="prefix" className="input" value={prefix} onChange={e=>setPrefix(e.target.value)} maxLength={12}/>
        <label className="field" htmlFor="count">تعداد (حداکثر ۱۰۰۰)</label><input id="count" className="input" value={count} onChange={e=>setCount(e.target.value)} type="number" min="1" max="1000"/>
        <button className="btn" onClick={createBatch} disabled={busy || !token}>{busy?"در حال ساخت...":"ساخت QR و کارت‌ها"}</button>
      </section>
      <section className="adminCard"><h2>خروجی برای نگهداری و چاپ</h2><p>پس از ساخت کارت‌ها، فایل CSV شامل شناسه، کد محرمانه و لینک QR و فایل JSON شامل تصویر QR هر کارت در دسترس است.</p>
        <button className="btn" onClick={downloadCsv} disabled={!cards.length}>دانلود CSV کدها</button>
        <button className="btn" onClick={downloadQrZip} disabled={!cards.length} style={{background:"#172033"}}>دانلود JSON تصاویر QR</button>
        <p>کد فعال‌سازی را روی کارت به شکل قابل مشاهده چاپ نکن. بهتر است داخل بسته‌بندی یا زیر برچسب خراشیدنی باشد.</p>
      </section>
    </div>
    {message && <div className="notice" style={{background:"#eef2ff",color:"#243d9d",marginTop:16}}>{message}</div>}
    {cards.length>0 && <section className="adminCard" style={{marginTop:16}}><h2>پیش‌نمایش کارت‌های ساخته‌شده ({cards.length})</h2><p>تصاویر QR اینجا در مرورگر ساخته شده‌اند و لینک‌های آن‌ها به دامنه تنظیم‌شده در سرور وابسته است.</p><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:12}}>{cards.slice(0,12).map(c=><div key={c.code} className="feature"><img src={c.qrDataUrl} alt={`QR ${c.code}`} style={{width:"100%",maxWidth:140}}/><strong>{c.code}</strong></div>)}</div></section>}
    <footer className="footer">اطلاعات خروجی و کدهای فعال‌سازی را امن نگه دار.</footer>
  </div></main>;
}
