"use client";

import { FormEvent, useState } from "react";

type Notice = { type: "ok" | "err"; text: string } | null;

export default function OrderPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [instagram, setInstagram] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Notice>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, quantity: Number(quantity), instagram }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ثبت درخواست انجام نشد.");
      setMessage({ type: "ok", text: "درخواستت ثبت شد. به‌زودی برای هماهنگی سفارش باهات تماس می‌گیریم." });
      setName(""); setPhone(""); setQuantity("1"); setInstagram("");
    } catch (error) {
      setMessage({ type: "err", text: error instanceof Error ? error.message : "ارتباط با سرور برقرار نشد." });
    } finally { setBusy(false); }
  }

  return <main className="activationPage orderPage">
    <div className="activationWrap">
      <header className="activationTop">
        <a href="/" className="miniBrand"><span className="miniMark">پ</span><span>پیکاسو <b>کارت</b></span></a>
        <a href="/" className="activationTag">بازگشت به صفحه اصلی ←</a>
      </header>
      <section className="activationHero">
        <span className="eyebrow">PIKASO CARD</span>
        <h1>سفارش کارتت رو <span>ثبت کن.</span></h1>
      </section>
      <form className="panel" onSubmit={submit}>
        <h2>درخواست سفارش</h2>
        <p className="sub">اطلاعاتت رو وارد کن تا برای هماهنگی باهات تماس بگیریم.</p>
        <label className="field" htmlFor="order-name">نام و نام خانوادگی</label>
        <input className="input orderInput" id="order-name" value={name} onChange={e => setName(e.target.value)} placeholder="نام شما" required maxLength={100} />
        <label className="field" htmlFor="order-phone">شماره تماس</label>
        <input className="input" id="order-phone" value={phone} onChange={e => setPhone(e.target.value)} placeholder="09xxxxxxxxx" required inputMode="tel" dir="ltr" pattern="[+0-9۰-۹ ()-]{8,20}" maxLength={20} />
        <label className="field" htmlFor="order-quantity">تعداد کارت</label>
        <select className="input orderInput" id="order-quantity" value={quantity} onChange={e => setQuantity(e.target.value)}>
          <option value="1">۱ عدد</option><option value="2">۲ عدد</option><option value="5">۵ عدد</option><option value="10">۱۰ عدد</option><option value="20">۲۰ عدد</option><option value="50">۵۰ عدد یا بیشتر</option>
        </select>
        <label className="field" htmlFor="order-instagram">آیدی اینستاگرام (اختیاری)</label>
        <input className="input" id="order-instagram" value={instagram} onChange={e => setInstagram(e.target.value)} placeholder="مثلاً @yourshop" dir="ltr" maxLength={100} autoCapitalize="none" autoCorrect="off" />
        <button className="btn" disabled={busy}>{busy ? "در حال ثبت..." : "ثبت درخواست سفارش ←"}</button>
        {message && <div role="status" className={`notice ${message.type}`}>{message.text}</div>}
      </form>
    </div>
  </main>;
}
