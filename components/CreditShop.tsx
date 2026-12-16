"use client";

import { BadgeCheck, Check, CircleHelp, Gift, ShieldCheck, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

const packages = [
  { id: "credits40", title: "Liten", questions: 40, price: 49, note: "For litt ekstra hjelp", featured: false },
  { id: "credits120", title: "Populær", questions: 120, price: 119, note: "God verdi", featured: true },
  { id: "credits300", title: "Stor", questions: 300, price: 249, note: "Lavest pris per spørsmål", featured: false },
] as const;
const subscriptions = [
  { id: "monthly", title: "Vedi Pluss", price: 99, questions: 150, benefits: ["150 nye spørsmål hver måned", "For jevnlig teknologihjelp", "Avslutt når du vil"], featured: true },
  { id: "pro", title: "Vedi Pro", price: 199, questions: 400, benefits: ["400 nye spørsmål hver måned", "For familier og storbrukere", "Avslutt når du vil"], featured: false },
] as const;
type OfferId = "rescue10" | typeof packages[number]["id"] | typeof subscriptions[number]["id"];
type RescueOffer = { eligible: true; priceNok: number; questions: number; expiresAt: string };
type Balance = { freeRemaining: number; credits: number; persistent: boolean; paymentsLive: boolean; rescueOffer: RescueOffer | null };

export function CreditShop() {
  const [busy, setBusy] = useState<OfferId | null>(null);
  const [notice, setNotice] = useState("");
  const [visitorId, setVisitorId] = useState("");
  const [balance, setBalance] = useState<Balance | null>(null);
  const [balanceState, setBalanceState] = useState<"loading" | "ready" | "unavailable">("loading");
  const totalAvailable = useMemo(() => (balance?.freeRemaining || 0) + (balance?.credits || 0), [balance]);

  const load = useCallback(async (id: string) => {
    setBalanceState("loading");
    try {
      const response = await fetch(`/api/billing/status?visitorId=${id}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Balance unavailable");
      setBalance(await response.json());
      setBalanceState("ready");
    } catch {
      setBalance(null);
      setBalanceState("unavailable");
    }
  }, []);

  useEffect(() => {
    const key = "vedi-visitor-id";
    const saved = localStorage.getItem(key) || crypto.randomUUID();
    localStorage.setItem(key, saved);
    setVisitorId(saved);
    void load(saved);
    const params = new URLSearchParams(location.search);
    if (params.get("success")) {
      setNotice("Takk! Betalingen er mottatt. Spørsmålene blir lagt til når betalingen er bekreftet.");
      window.setTimeout(() => void load(saved), 1800);
    }
    if (params.get("cancelled")) setNotice("Betalingen ble avbrutt. Ingenting er belastet.");
  }, [load]);

  async function buy(offer: OfferId) {
    if (!visitorId || busy) return;
    setBusy(offer);
    setNotice("");
    try {
      const response = await fetch("/api/billing/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offer, visitorId }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Kunne ikke starte betalingen.");
      if (data.demo) {
        setNotice(`Demokjøp fullført: ${data.credits} testspørsmål er lagt til. Ingen betaling er utført.`);
        await load(visitorId);
        window.dispatchEvent(new Event("vedi-usage-change"));
        return;
      }
      if (!data.url) throw new Error("Betalingssiden mangler.");
      location.assign(data.url);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Noe gikk galt.");
    } finally {
      setBusy(null);
    }
  }

  return <section className="credit-shop">
    <span className="eyebrow"><Sparkles size={15} /> Vedi-spørsmål</span>
    <h1>Enkelt å forstå.<br />Enkelt å fylle på.</h1>
    <p>Du får 10 gratis spørsmål hver dag. Trenger du mer, kan du betale én gang eller velge et abonnement. Ingen skjulte gebyrer.</p>

    {balanceState === "loading" && <div className="service-state loading"><span className="state-spinner" />Henter spørsmålsstatus …</div>}
    {balanceState === "unavailable" && <div className="service-state unavailable"><b>Spørsmålsstatusen kan ikke hentes akkurat nå.</b><span>Ingen feilaktig saldo vises. Prøv igjen senere eller se <a href="/status">driftsstatus</a>.</span></div>}
    {balance && <div className={`question-overview ${totalAvailable === 0 ? "empty" : ""}`}>
      <div className="question-overview-icon"><CircleHelp size={24} /></div>
      <div><small>Tilgjengelig nå</small><strong>{totalAvailable} spørsmål</strong><span>{balance.freeRemaining} gratis i dag + {balance.credits} kjøpte</span></div>
      <div className="question-reset"><BadgeCheck size={17} /><span>De 10 gratis spørsmålene fylles på hver dag</span></div>
    </div>}
    {balance && !balance.paymentsLive && <div className="demo-banner"><b>Demomodus</b><span>Stripe er ikke konfigurert. Knappene legger til testspørsmål uten betaling.</span></div>}
    {notice && <p className="credit-notice" role="status">{notice}</p>}

    {balance?.rescueOffer && <aside className="rescue-offer" aria-labelledby="rescue-title">
      <div className="rescue-icon"><Gift size={25} /></div>
      <div><span className="rescue-label">Tilfeldig påfyllingstilbud</span><h2 id="rescue-title">Tom for spørsmål? Legg til 10 nå for 5 kr.</h2><p>Du ble tilfeldig valgt blant brukere som har brukt opp spørsmålene sine i dag. Tilbudet kan brukes én gang i dag og har ingen binding.</p></div>
      <button onClick={() => buy("rescue10")} disabled={Boolean(busy)}>{busy === "rescue10" ? "Åpner …" : "Få 10 for 5 kr"}</button>
      <small><ShieldCheck size={14} /> Ekte tilfeldig tilbud: 35 % daglig sjanse når saldoen er tom. Ingen falsk nedtelling.</small>
    </aside>}

    <div className="pricing-section"><div className="pricing-heading"><div><h2>Kjøp én gang</h2><p>Spørsmålene utløper ikke. Ingen binding.</p></div></div>
      <div className="package-grid">{packages.map(item => {
        const each = (item.price / item.questions).toFixed(2).replace(".", ",");
        return <article key={item.id} className={item.featured ? "featured" : ""}>{item.featured && <span className="pricing-tag">Mest valgt</span>}<small>{item.note}</small><h3>{item.title}</h3><div className="question-count"><strong>{item.questions}</strong><span>spørsmål</span></div><div className="price-line"><b>{item.price} kr</b><span>{each} kr per spørsmål</span></div><button onClick={() => buy(item.id)} disabled={Boolean(busy)}>{busy === item.id ? "Åpner …" : `Kjøp for ${item.price} kr`}</button></article>;
      })}</div>
    </div>

    <div className="pricing-section subscription-section"><div className="pricing-heading"><div><h2>Abonnement</h2><p>Nye spørsmål hver måned. Avslutt når du vil.</p></div></div>
      <div className="subscription-grid">{subscriptions.map(item => <article key={item.id} className={item.featured ? "featured" : ""}>{item.featured && <span className="pricing-tag">Anbefalt</span>}<h3>{item.title}</h3><div className="subscription-price"><strong>{item.price} kr</strong><small>/ måned</small></div><p>{(item.price / item.questions).toFixed(2).replace(".", ",")} kr per spørsmål</p><ul>{item.benefits.map(benefit => <li key={benefit}><Check size={15} /> {benefit}</li>)}</ul><button onClick={() => buy(item.id)} disabled={Boolean(busy)}>{busy === item.id ? "Åpner …" : `Velg ${item.title}`}</button></article>)}</div>
    </div>
    <div className="pricing-trust"><ShieldCheck size={18} /><span><b>Trygg og tydelig betaling</b> Priser er i NOK. Stripe håndterer betalingen. Abonnement fornyes månedlig til du avslutter.</span></div>
  </section>;
}
