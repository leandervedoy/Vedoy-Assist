"use client";

import { Check, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

const packages = [
  { id: "credits40", title: "40 poeng", price: "49 kr", detail: "1,23 kr per svar", note: "For litt ekstra hjelp", featured: false },
  { id: "credits120", title: "120 poeng", price: "119 kr", detail: "0,99 kr per svar", note: "Mest populær", featured: true },
  { id: "credits300", title: "300 poeng", price: "249 kr", detail: "0,83 kr per svar", note: "Lavest pris per svar", featured: false },
] as const;
const subscriptions = [
  { id: "monthly", title: "Vedi Pluss", price: "99 kr", suffix: "/ måned", credits: "150 poeng hver måned", benefits: ["For jevnlig teknologihjelp", "Poeng fylles på automatisk", "Avslutt når du vil"], featured: true },
  { id: "pro", title: "Vedi Pro", price: "199 kr", suffix: "/ måned", credits: "400 poeng hver måned", benefits: ["For familier og storbrukere", "Best abonnementsverdi", "Avslutt når du vil"], featured: false },
] as const;
type OfferId = typeof packages[number]["id"] | typeof subscriptions[number]["id"];

export function CreditShop() {
  const [busy, setBusy] = useState<OfferId | null>(null);
  const [notice, setNotice] = useState("");
  const [visitorId, setVisitorId] = useState("");
  const [balance, setBalance] = useState<{ freeRemaining: number; credits: number; persistent: boolean; paymentsLive: boolean } | null>(null);
  const [balanceState, setBalanceState] = useState<"loading" | "ready" | "unavailable">("loading");
  useEffect(() => {
    const key = "vedi-visitor-id";
    const saved = localStorage.getItem(key) || crypto.randomUUID();
    localStorage.setItem(key, saved); setVisitorId(saved);
    const load = () => { setBalanceState("loading"); return fetch(`/api/billing/status?visitorId=${saved}`).then(async response => { if (!response.ok) throw new Error("Balance unavailable"); return response.json(); }).then(result => { setBalance(result); setBalanceState("ready"); }).catch(() => { setBalance(null); setBalanceState("unavailable"); }); };
    load();
    const params = new URLSearchParams(location.search);
    if (params.get("success")) { setNotice("Takk! Betalingen er mottatt. Poengene oppdateres straks."); window.setTimeout(load, 1800); }
    if (params.get("cancelled")) setNotice("Betalingen ble avbrutt. Ingenting er belastet.");
  }, []);
  async function buy(offer: OfferId) {
    if (!visitorId) return; setBusy(offer); setNotice("");
    try {
      const response = await fetch("/api/billing/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offer, visitorId }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (data.demo) {
        setNotice(`Demokjøp fullført: ${data.credits} testpoeng er lagt til. Ingen betaling er utført.`);
        setBusy(null);
        const status = await fetch(`/api/billing/status?visitorId=${visitorId}`).then(result => result.json());
        setBalance(status);
        window.dispatchEvent(new Event("vedi-usage-change"));
        return;
      }
      if (!data.url) throw new Error("Betalingssiden mangler.");
      location.assign(data.url);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Noe gikk galt."); setBusy(null); }
  }
  return <section className="credit-shop">
    <span className="eyebrow"><Sparkles size={15} /> Vedi-poeng</span>
    <h1>Mer hjelp, når du trenger det.</h1>
    <p>Du får 10 gratis spørsmål hver dag. Kjøp en poengpakke uten binding, eller spar mer med et abonnement.</p>
    {balanceState === "loading" && <div className="service-state loading"><span className="state-spinner" />Henter saldoen din …</div>}
    {balanceState === "unavailable" && <div className="service-state unavailable"><b>Saldoen kan ikke hentes akkurat nå.</b><span>Ingen tall vises før forbindelsen til databasen er tilbake. Prøv å laste siden på nytt, eller se <a href="/status">driftsstatus</a>.</span></div>}
    {balance && !balance.paymentsLive && <div className="demo-banner"><b>Demomodus</b><span>Stripe er ikke konfigurert. Knappene legger til testpoeng uten betaling.</span></div>}
    {balance && <div className="credit-balance"><b>{balance.credits} Vedi-poeng</b><span>{balance.freeRemaining} av 10 gratis spørsmål igjen i dag</span>{!balance.persistent && <small>Supabase må kobles til før kjøpte poeng kan lagres permanent.</small>}</div>}
    {notice && <p className="credit-notice">{notice}</p>}

    <div className="pricing-section"><div className="pricing-heading"><h2>Poengpakker</h2><p>Betal én gang. Ingen binding.</p></div><div className="package-grid">{packages.map(item => <article key={item.id} className={item.featured ? "featured" : ""}>{item.featured && <span className="pricing-tag">Mest valgt</span>}<small>{item.note}</small><h3>{item.title}</h3><strong>{item.price}</strong><p>{item.detail}</p><button onClick={() => buy(item.id)} disabled={Boolean(busy)}>{busy === item.id ? "Åpner …" : "Kjøp poeng"}</button></article>)}</div></div>

    <div className="pricing-section subscription-section"><div className="pricing-heading"><h2>Abonnement</h2><p>For deg som bruker Vedi ofte.</p></div><div className="subscription-grid">{subscriptions.map(item => <article key={item.id} className={item.featured ? "featured" : ""}>{item.featured && <span className="pricing-tag">Anbefalt</span>}<h3>{item.title}</h3><div className="subscription-price"><strong>{item.price}</strong><small>{item.suffix}</small></div><p>{item.credits}</p><ul>{item.benefits.map(benefit => <li key={benefit}><Check size={15} /> {benefit}</li>)}</ul><button onClick={() => buy(item.id)} disabled={Boolean(busy)}>{busy === item.id ? "Åpner …" : "Velg abonnement"}</button></article>)}</div></div>
    <small className="pricing-fineprint">Sikker betaling med Stripe. Priser vises i NOK. Abonnement fornyes månedlig og kan avsluttes før neste fornyelse.</small>
  </section>;
}
