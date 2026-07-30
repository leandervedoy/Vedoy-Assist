"use client";

import { useEffect, useState } from "react";

const offers = [
  ["credits40", "40 poeng", "49 kr", "For små behov"],
  ["credits120", "120 poeng", "119 kr", "Mest verdi"],
  ["credits300", "300 poeng", "249 kr", "Best pris per svar"],
  ["monthly", "Vedi Pluss", "99 kr/mnd", "150 poeng hver måned"],
  ["pro", "Vedi Pro", "199 kr/mnd", "400 poeng hver måned"],
] as const;

export function CreditShop() {
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [visitorId, setVisitorId] = useState("");
  const [balance, setBalance] = useState<{ freeRemaining: number; credits: number; persistent: boolean } | null>(null);
  useEffect(() => {
    const key = "vedi-visitor-id";
    const saved = localStorage.getItem(key) || crypto.randomUUID();
    localStorage.setItem(key, saved); setVisitorId(saved);
    fetch(`/api/billing/status?visitorId=${saved}`).then(response => response.ok ? response.json() : null).then(setBalance).catch(() => setBalance(null));
    const params = new URLSearchParams(location.search);
    if (params.get("success")) setNotice("Takk! Poengene blir lagt til når betalingen er bekreftet.");
    if (params.get("cancelled")) setNotice("Betalingen ble avbrutt. Ingen betaling er gjennomført.");
  }, []);
  async function buy(offer: typeof offers[number][0]) {
    if (!visitorId) return; setBusy(offer); setNotice("");
    try {
      const response = await fetch("/api/billing/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offer, visitorId }) });
      const data = await response.json();
      if (!response.ok || !data.url) throw new Error(data.error);
      location.assign(data.url);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Noe gikk galt."); setBusy(null); }
  }
  return <section className="credit-shop"><p className="eyebrow">Vedi-poeng</p><h1>10 gratis spørsmål hver dag</h1><p>Fortsett med poeng, eller velg et abonnement. Større pakker gir lavere pris per svar.</p>{balance && <div className="credit-balance"><b>{balance.credits} Vedi-poeng</b><span>{balance.freeRemaining} gratis spørsmål igjen i dag</span>{!balance.persistent && <small>Koble Supabase for at kjøpte poeng skal lagres permanent.</small>}</div>}{notice && <p className="credit-notice">{notice}</p>}<div className="credit-grid">{offers.map(([id, title, price, detail]) => <article key={id} className={id === "credits120" ? "recommended" : ""}><h2>{title}</h2><strong>{price}</strong><p>{detail}</p><button onClick={() => buy(id)} disabled={Boolean(busy)}>{busy === id ? "Åpner betaling …" : "Velg"}</button></article>)}</div><small>Betaling håndteres av Stripe. Poeng gjelder for Vedi-svar og refunderes ikke etter bruk. Abonnement kan avsluttes før neste fornyelse.</small></section>;
}
