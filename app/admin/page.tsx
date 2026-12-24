"use client";

import { useState } from "react";
import { jsPDF } from "jspdf";
import JSZip from "jszip";

type Card = { code: string; qrDataUrl: string; url: string };
type ManagedCard = { code: string; status?: string; instagramUrl?: string; createdAt?: string | Date };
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
  const [inventory, setInventory] = useState<ManagedCard[]>([]);
  const [inventoryBusy, setInventoryBusy] = useState(false);
  const [deletingCode, setDeletingCode] = useState("");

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
  async function loadInventory() {
    setInventoryBusy(true); setMessage("");
    try {
      const res = await fetch("/api/admin/cards", { headers: { "x-admin-token": token } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "دریافت کارت‌ها ناموفق بود.");
      setInventory(data.cards || []);
    } catch (e) { setMessage(e instanceof Error ? e.message : "خطا در دریافت کارت‌ها"); }
    finally { setInventoryBusy(false); }
  }
  async function deleteOneCard(code: string) {
    if (!window.confirm(`کارت ${code} و سوابق اسکن آن حذف شود؟ این کار قابل بازگشت نیست.`)) return;
    setDeletingCode(code); setMessage("");
    try {
      const res = await fetch("/api/admin/cards", { method: "DELETE", headers: { "Content-Type": "application/json", "x-admin-token": token }, body: JSON.stringify({ code }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || "حذف کارت ناموفق بود.");
      setMessage(data.message); setInventory(prev => prev.filter(c => c.code !== code)); setCards(prev => prev.filter(c => c.code !== code));
      await loadStats();
    } catch (e) { setMessage(e instanceof Error ? e.message : "حذف کارت ناموفق بود."); }
    finally { setDeletingCode(""); }
  }
  async function deleteAllCards() {
    const first = window.confirm("هشدار: تمام کارت‌ها و سوابق اسکن آن‌ها حذف می‌شوند. این عملیات قابل بازگشت نیست. ادامه می‌دهی؟");
    if (!first) return;
    const confirmation = window.prompt('برای تأیید نهایی دقیقاً عبارت DELETE ALL CARDS را وارد کن:');
    if (confirmation !== "DELETE ALL CARDS") { setMessage("حذف همه کارت‌ها لغو شد؛ عبارت تأیید مطابقت نداشت."); return; }
    setInventoryBusy(true); setMessage("");
    try {
      const res = await fetch("/api/admin/cards", { method: "DELETE", headers: { "Content-Type": "application/json", "x-admin-token": token }, body: JSON.stringify({ all: true, confirmation }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || "حذف همه کارت‌ها ناموفق بود.");
      setInventory([]); setCards([]); setMessage(data.message); await loadStats();
    } catch (e) { setMessage(e instanceof Error ? e.message : "حذف همه کارت‌ها ناموفق بود."); }
    finally { setInventoryBusy(false); }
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

  return <main className="adminShell" dir="rtl">
    <aside className="adminSidebar">
      <a className="adminBrand" href="/"><span className="adminLogo">پ</span><span>پیکاسو <b>کارت</b><small>پنل مدیریت</small></span></a>
      <div className="adminNavLabel">فضای کاری</div>
      <a className="adminNav active" href="#overview"><span>▦</span> نمای کلی</a>
      <a className="adminNav" href="#create"><span>▣</span> ساخت کارت‌ها</a>
      <a className="adminNav" href="#exports"><span>⇩</span> خروجی چاپ</a>
      <div className="sidebarBottom"><span className="statusDot"/> سیستم مدیریت کارت‌ها <small>نسخه وب</small></div>
    </aside>
    <div className="adminMain">
      <header className="adminTopbar"><div><span className="adminOverline">PIKASO CARD / ADMIN</span><h1>داشبورد مدیریت</h1><p>همه‌چیز برای ساخت، پیگیری و آماده‌سازی کارت‌ها یک‌جا.</p></div><a href="/" className="adminHomeLink">↗ مشاهده سایت</a></header>
      <section className="adminTokenBar"><div className="tokenIcon">⌘</div><div className="tokenText"><strong>دسترسی امن مدیر</strong><span>برای دریافت آمار و ساخت کارت، توکن مدیریت را وارد کن.</span></div><div className="tokenInputWrap"><input className="adminInput" id="admin-token" value={token} onChange={e=>setToken(e.target.value)} placeholder="ADMIN_TOKEN" type="password" autoComplete="current-password"/><button className="adminPrimary small" onClick={async()=>{await loadStats(); await loadInventory();}}>اتصال و دریافت آمار</button></div></section>
      <section id="overview" className="adminStatsGrid">
        <article className="adminStat"><div className="statHead"><span>مجموع کارت‌ها</span><span className="statIcon">▣</span></div><strong>{stats ? stats.total.toLocaleString('fa-IR') : '—'}</strong><small>تمام کارت‌های ثبت‌شده</small></article>
        <article className="adminStat"><div className="statHead"><span>کارت‌های فعال</span><span className="statIcon green">✓</span></div><strong>{stats ? stats.active.toLocaleString('fa-IR') : '—'}</strong><small>متصل به صفحه اینستاگرام</small></article>
        <article className="adminStat"><div className="statHead"><span>کارت‌های غیرفعال</span><span className="statIcon blue">◷</span></div><strong>{stats ? stats.inactive.toLocaleString('fa-IR') : '—'}</strong><small>آماده برای فعال‌سازی</small></article>
        <article className="adminStat"><div className="statHead"><span>اسکن‌های ثبت‌شده</span><span className="statIcon yellow">⌁</span></div><strong>{stats ? stats.scans.toLocaleString('fa-IR') : '—'}</strong><small>مجموع اسکن‌های گزارش‌شده</small></article>
      </section>
      <div className="adminWorkspace">
        <section id="create" className="adminPanel createPanel"><div className="adminPanelTitle"><div><span className="panelEyebrow">BATCH GENERATOR</span><h2>ساخت دسته‌ای کارت</h2><p>برای هر کارت یک شناسه و QR اختصاصی ایجاد می‌شود.</p></div><span className="panelBadge">۰۱ / تولید</span></div>
          <label className="adminLabel" htmlFor="prefix">پیشوند شناسه کارت</label><input id="prefix" className="adminInput" value={prefix} onChange={e=>setPrefix(e.target.value)} maxLength={12} placeholder="CARD"/>
          <label className="adminLabel" htmlFor="count">تعداد کارت‌ها</label><div className="countInputRow"><input id="count" className="adminInput" value={count} onChange={e=>setCount(e.target.value)} type="number" min="1" max="1000"/><span>عدد · حداکثر ۱۰۰۰</span></div>
          <div className="batchHint"><span>✦</span><div><strong>آماده‌سازی سریع</strong><small>شناسه‌ها یکتا هستند و QR هر کارت جداگانه ساخته می‌شود.</small></div></div>
          <button className="adminPrimary full" onClick={createBatch} disabled={busy || !token}>{busy ? <><span className="spinner"/> در حال ساخت کارت‌ها...</> : <>ساخت کارت‌ها و QR <span>←</span></>}</button>
        </section>
        <section id="exports" className="adminPanel exportPanel"><div className="adminPanelTitle"><div><span className="panelEyebrow">PRINT STUDIO</span><h2>مرکز خروجی چاپ</h2><p>فایل‌های موردنیاز چاپخانه را دریافت کن.</p></div><span className="printIcon">▤</span></div>
          <div className="exportOption"><span className="exportFile pdf">PDF</span><div><strong>فایل آماده چاپ</strong><small>کارت ۲۰×۲۰ سانتی‌متر · چندصفحه‌ای</small></div><span className="exportCheck">✓</span></div>
          <button className="adminPrimary full" onClick={downloadPrintPdf} disabled={!cards.length || exportBusy}>{exportBusy ? 'در حال آماده‌سازی...' : 'دانلود PDF چاپخانه'}</button>
          <div className="exportOption"><span className="exportFile svg">SVG</span><div><strong>فایل‌های لایه‌باز</strong><small>هر کارت با QR مستقل در یک فایل</small></div></div>
          <button className="adminSecondary full" onClick={downloadLayeredSvgs} disabled={!cards.length || exportBusy}>دانلود فایل‌های SVG (ZIP)</button>
          <button className="adminTextButton" onClick={downloadCsv} disabled={!cards.length}>دانلود فهرست شناسه‌ها (CSV) <span>↓</span></button>
          {!cards.length && <div className="emptyState"><span>▧</span><strong>هنوز کارت جدیدی ساخته نشده</strong><small>ابتدا تعداد را مشخص کن و کارت‌ها را بساز.</small></div>}
        </section>
      </div>
      <section id="manage-cards" className="adminPanel generatedPanel">
        <div className="adminPanelTitle"><div><span className="panelEyebrow">CARD MANAGEMENT</span><h2>مدیریت و حذف کارت‌ها</h2><p>کارت مشخص را جداگانه حذف کن یا همه را برای شروع دوباره پاک کن.</p></div><button className="adminSecondary" onClick={loadInventory} disabled={!token || inventoryBusy}>{inventoryBusy ? "در حال دریافت..." : "به‌روزرسانی فهرست"}</button></div>
        <div className="deleteAllRow"><div><strong>شروع دوباره از صفر</strong><small>حذف همه کارت‌ها و سوابق اسکن؛ شناسه‌شمار هم بازنشانی می‌شود.</small></div><button className="dangerButton" onClick={deleteAllCards} disabled={!token || inventoryBusy}>حذف همه کارت‌ها</button></div>
        {!inventory.length ? <div className="emptyState"><strong>فهرست کارت‌ها هنوز بارگذاری نشده</strong><small>برای دیدن کارت‌های موجود، ابتدا اتصال مدیر را برقرار کن و «به‌روزرسانی فهرست» را بزن.</small></div> : <div className="managedCardsList">{inventory.map(c=><div className="managedCardRow" key={c.code}><div className="managedCardCode"><strong>{c.code}</strong><small>{c.status === "active" ? "فعال" : "غیرفعال"}{c.instagramUrl ? " · متصل به اینستاگرام" : ""}</small></div><span className={`managedStatus ${c.status === "active" ? "isActive" : ""}`}>{c.status === "active" ? "فعال" : "غیرفعال"}</span><button className="dangerOutlineButton" onClick={()=>deleteOneCard(c.code)} disabled={!!deletingCode || inventoryBusy}>{deletingCode === c.code ? "در حال حذف..." : "حذف کارت"}</button></div>)}</div>}
      </section>
      {message && <div className="adminMessage" role="status"><span>ⓘ</span>{message}</div>}
      {cards.length > 0 && <section className="adminPanel generatedPanel"><div className="adminPanelTitle"><div><span className="panelEyebrow">GENERATED CARDS</span><h2>کارت‌های ساخته‌شده <span className="resultCount">{cards.length.toLocaleString('fa-IR')}</span></h2><p>پیش‌نمایش ۱۲ کارت اول از این سری.</p></div><button className="adminSecondary" onClick={downloadCsv}>خروجی CSV</button></div><div className="generatedGrid">{cards.slice(0,12).map(c=><div key={c.code} className="generatedItem"><img src={c.qrDataUrl} alt={`QR ${c.code}`}/><div><strong>{c.code}</strong><small>QR اختصاصی</small></div><span className="statusDot"/></div>)}</div></section>}
      <footer className="adminFooter"><span>PIKASO CARD</span><span>اطلاعات دسترسی و فایل‌های چاپی را امن نگه دار.</span></footer>
    </div>
  </main>;
}
