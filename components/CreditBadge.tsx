"use client";

import Link from "next/link";
import { Coins, Plus } from "lucide-react";
import { useEffect, useState } from "react";

type Balance = { freeRemaining: number; credits: number };

export function CreditBadge({ locale }: { locale: "nb" | "en" }) {
  const [balance, setBalance] = useState<Balance | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "unavailable">("loading");
  useEffect(() => {
    const load = () => {
      const key = "vedi-visitor-id";
      const visitorId = localStorage.getItem(key) || crypto.randomUUID();
      localStorage.setItem(key, visitorId);
      setState("loading");
      fetch(`/api/billing/status?visitorId=${visitorId}`)
        .then(async response => {
          if (!response.ok) throw new Error("Billing status unavailable");
          return response.json();
        })
        .then(result => { setBalance(result); setState("ready"); })
        .catch(() => { setBalance(null); setState("unavailable"); });
    };
    load();
    window.addEventListener("vedi-usage-change", load);
    return () => window.removeEventListener("vedi-usage-change", load);
  }, []);
  const copy = locale === "nb"
    ? { title: "Se priser og kjøp flere Vedi-poeng", remaining: "gratis igjen", today: "i dag", credits: "Vedi-poeng" }
    : { title: "See prices and buy more Vedi credits", remaining: "free left", today: "today", credits: "Vedi credits" };

  if (state === "loading") return <span className="credit-badge credit-badge-loading" aria-label={locale === "nb" ? "Laster poengsaldo" : "Loading credit balance"}><Coins size={16} /><span><b>…</b><small>{locale === "nb" ? "Laster poeng" : "Loading credits"}</small></span></span>;
  if (state === "unavailable") return <Link className="credit-badge credit-badge-unavailable" href="/status" title={locale === "nb" ? "Poengsaldoen er midlertidig utilgjengelig. Se status." : "Credit balance is temporarily unavailable. View status."}><Coins size={16} /><span><b>{locale === "nb" ? "Ikke tilgjengelig" : "Unavailable"}</b><small>{locale === "nb" ? "Sjekk status" : "Check status"}</small></span></Link>;
  const freeRemaining = balance!.freeRemaining;
  const credits = balance!.credits;
  return <Link className="credit-badge" href="/credits" title={copy.title} aria-label={`${freeRemaining} ${copy.remaining} ${copy.today}. ${credits} ${copy.credits}.`}>
    <Coins size={16} />
    <span><b>{freeRemaining} {copy.remaining}</b><small>{credits} {copy.credits} · {copy.today}</small></span>
    <Plus size={15} />
  </Link>;
}
