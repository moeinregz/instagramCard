"use client";

import { useState } from "react";
import { jsPDF } from "jspdf";
import JSZip from "jszip";

type Card = { code: string; qrDataUrl: string; url: string };
const CARD_SIZE = 200;
const QR_BOX = { x: 74.2, y: 133.2, w: 51.8, h: 47.8 };
const QR = { x: 77.8, y: 135.2, w: 45.0, h: 45.0 };

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [count, setCount] = useState("100");
  const [prefix, setPrefix] = useState("CARD");
  const [busy, setBusy] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState<{total:number;active:number;inactive:number;scans:number}|null>(null);

  async function createBatch() {
    setBusy(true); setMessage(""); setCards([]);
    try {
      const res = await fetch("/api/admin/batch", { method:"POST", headers:{"Content-Type":"application/json","x-admin-token":token}, body:JSON.stringify({count:Number(count),prefix}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا");
      setCards(data.cards); setMessage(`${data.count} کارت ساخته شد. حالا می‌تونی فایل چاپی PDF و فایل‌های لایه‌باز SVG رو بگیری.`);
    } catch(e) { setMessage(e instanceof Error ? e.message : "خطا"); }
    finally { setBusy(false); }
  }
  async function loadStats() {
    setMessage("");
    try { const res = await fetch("/api/admin/stats", {headers:{"x-admin-token":token}}); const data = await res.json(); if(!res.ok) throw new Error(data.error || "خطا"); setStats(data); }
    catch(e) { setMessage(e instanceof Error ? e.message : "خطا"); }
  }
  function downloadBlob(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function downloadCsv() {
    const rows = [["card_code","qr_url"], ...cards.map(c=>[c.code,c.url])];
    const csv = "\uFEFF" + rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\r\n");
    downloadBlob(new Blob([csv],{type:"text/csv;charset=utf-8;"}),"pikaso-card-codes.csv");
  }
  async function getTemplateDataUrl() {
    const response = await fetch("/print-card-template.png");
    if (!response.ok) throw new Error("تصویر اصلی کارت پیدا نشد.");
    const blob = await response.blob();
    return await new Promise<string>((resolve,reject)=>{ const reader=new FileReader(); reader.onload=()=>resolve(String(reader.result)); reader.onerror=()=>reject(new Error("خواندن تصویر کارت ناموفق بود.")); reader.readAsDataURL(blob); });
  }
  function cardSvg(card: Card, templateData: string) {
    // 1248px template; the white QR area covers the placeholder QR in the mockup.
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="200mm" height="200mm" viewBox="0 0 1254 1254"><title>${card.code}</title><image x="0" y="0" width="1254" height="1254" preserveAspectRatio="none" xlink:href="${templateData}"/><rect x="466" y="836" width="326" height="300" rx="24" fill="#fff"/><image x="489" y="851" width="278" height="278" preserveAspectRatio="xMidYMid meet" xlink:href="${card.qrDataUrl}"/></svg>`;
  }
  async function downloadLayeredSvgs() {
    if (!cards.length) return;
    setExportBusy(true); setMessage("");
    try {
      const template = await getTemplateDataUrl(); const zip = new JSZip();
      cards.forEach(card=>zip.file(`${card.code}.svg`, cardSvg(card,template)));
      zip.file("README.txt", "فایل‌های SVG لایه‌باز هستند. هر فایل یک کارت با QR اختصاصی دارد. ابعاد هر کارت ۲۰×۲۰ سانتی‌متر است. قبل از چاپ انبوه، یک نمونه را در اندازه واقعی اسکن و تأیید کنید.");
      downloadBlob(await zip.generateAsync({type:"blob"}),"pikaso-card-layered-svgs.zip");
    } catch(e) { setMessage(e instanceof Error ? e.message : "ساخت فایل لایه‌باز ناموفق بود."); }
    finally { setExportBusy(false); }
  }
  async function downloadPrintPdf() {
    if (!cards.length) return;
    setExportBusy(true); setMessage("");
    try {
      const template = await getTemplateDataUrl();
      const pdf = new jsPDF({orientation:"portrait",unit:"mm",format:[CARD_SIZE,CARD_SIZE],compress:true});
      for (let i=0;i<cards.length;i++) {
        if(i>0) pdf.addPage([CARD_SIZE,CARD_SIZE],"portrait");
        pdf.addImage(template,"PNG",0,0,CARD_SIZE,CARD_SIZE,undefined,"FAST");
        pdf.setFillColor(255,255,255); pdf.roundedRect(QR_BOX.x,QR_BOX.y,QR_BOX.w,QR_BOX.h,3,3,"F");
        pdf.addImage(cards[i].qrDataUrl,"PNG",QR.x,QR.y,QR.w,QR.h,undefined,"FAST");
      }
      pdf.save(`pikaso-card-print-${cards.length}.pdf`);
      setMessage(`PDF چاپی ${cards.length} کارت آماده شد. هر صفحه یک کارت ۲۰×۲۰ سانتی‌متری با QR اختصاصی دارد.`);
    } catch(e) { setMessage(e instanceof Error ? e.message : "ساخت PDF ناموفق بود."); }
    finally { setExportBusy(false); }
  }

  return <main className="page"><div className="wrap admin">
    <header className="topbar"><div className="brand"><div className="brandmark">پ</div><span>مدیریت کارت‌ها</span></div><a className="pill" href="/">صفحه اصلی</a></header>
    <section className="hero"><span className="eyebrow">پنل مدیریت خصوصی</span><h1>تولید کارت و فایل چاپ</h1><p className="lead">تعداد را وارد کن؛ برای هر کارت QR منحصربه‌فرد ساخته می‌شود و می‌توانی PDF چاپی و فایل SVG قابل ویرایش بگیری.</p></section>
    <div className="adminCard"><label className="field" htmlFor="admin-token">توکن مدیریت (ADMIN_TOKEN)</label><input className="input" id="admin-token" value={token} onChange={e=>setToken(e.target.value)} placeholder="توکن محرمانه Vercel" type="password" autoComplete="current-password"/><button className="btn" onClick={loadStats}>دریافت آمار کارت‌ها</button>
      {stats && <div className="features"><div className="feature"><strong>{stats.total}</strong><span>کل کارت‌ها</span></div><div className="feature"><strong>{stats.active}</strong><span>فعال</span></div><div className="feature"><strong>{stats.scans}</strong><span>اسکن ثبت‌شده</span></div></div>}
    </div>
    <div className="adminGrid" style={{marginTop:16}}>
      <section className="adminCard"><h2>ساخت دسته کارت‌ها</h2><p>برای چاپ سری جدید، تعداد را وارد کن. برای جلوگیری از تولید ناخواسته، قبل از ساخت مطمئن شو تعداد درست است.</p><label className="field" htmlFor="prefix">پیشوند شناسه</label><input id="prefix" className="input" value={prefix} onChange={e=>setPrefix(e.target.value)} maxLength={12}/><label className="field" htmlFor="count">تعداد کارت (حداکثر ۱۰۰۰)</label><input id="count" className="input" value={count} onChange={e=>setCount(e.target.value)} type="number" min="1" max="1000"/><button className="btn" onClick={createBatch} disabled={busy || !token}>{busy?"در حال ساخت...":"ساخت QR و کارت‌ها"}</button></section>
      <section className="adminCard"><h2>خروجی چاپخانه</h2><p>PDF چندصفحه‌ای در اندازه ۲۰×۲۰ سانتی‌متر؛ هر صفحه یک کارت با QR واقعی مخصوص همان شناسه. فایل SVG هم لایه‌های جداگانه تصویر و QR را نگه می‌دارد.</p><button className="btn" onClick={downloadPrintPdf} disabled={!cards.length || exportBusy}>{exportBusy?"در حال آماده‌سازی...":"دانلود PDF آماده چاپ"}</button><button className="btn" onClick={downloadLayeredSvgs} disabled={!cards.length || exportBusy} style={{background:"#172033"}}>دانلود فایل‌های لایه‌باز SVG (ZIP)</button><button className="btn" onClick={downloadCsv} disabled={!cards.length} style={{background:"#ADC7E9",color:"#131D38"}}>دانلود CSV شناسه‌ها</button><p>QRها به آدرس سایت متصل‌اند؛ قبل از چاپ ۱۰۰ عدد، یک نمونه را در اندازه واقعی اسکن کن.</p></section>
    </div>
    {message && <div className="notice" role="status" style={{background:"#ADC7E9",color:"#131D38",marginTop:16}}>{message}</div>}
    {cards.length>0 && <section className="adminCard" style={{marginTop:16}}><h2>پیش‌نمایش ({cards.length} کارت)</h2><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))",gap:12}}>{cards.slice(0,12).map(c=><div key={c.code} className="feature"><img src={c.qrDataUrl} alt={`QR ${c.code}`} style={{width:"100%",maxWidth:140}}/><strong>{c.code}</strong></div>)}</div></section>}
    <footer className="footer">فایل‌های چاپی و کدهای فعال‌سازی را امن نگه دار.</footer>
  </div></main>;
}
