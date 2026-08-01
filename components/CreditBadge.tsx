"use client";

import Link from "next/link";
import { Coins, Plus } from "lucide-react";
import { useEffect, useState } from "react";

type Balance = { freeRemaining: number; credits: number };

export function CreditBadge({ locale }: { locale: "nb" | "en" }) {
  const [balance, setBalance] = useState<Balance | null>(null);
  useEffect(() => {
    const load = () => {
      const key = "vedi-visitor-id";
      const visitorId = localStorage.getItem(key) || crypto.randomUUID();
      localStorage.setItem(key, visitorId);
      fetch(`/api/billing/status?visitorId=${visitorId}`)
        .then(response => response.ok ? response.json() : null)
        .then(setBalance)
        .catch(() => setBalance(null));
    };
    load();
    window.addEventListener("vedi-usage-change", load);
    return () => window.removeEventListener("vedi-usage-change", load);
  }, []);
  const freeRemaining = balance?.freeRemaining ?? 10;
  const credits = balance?.credits ?? 0;
  const copy = locale === "nb"
    ? { title: "Se priser og kjøp flere Vedi-poeng", remaining: "gratis igjen", today: "i dag", credits: "Vedi-poeng" }
    : { title: "See prices and buy more Vedi credits", remaining: "free left", today: "today", credits: "Vedi credits" };

  return <Link className="credit-badge" href="/credits" title={copy.title} aria-label={`${freeRemaining} ${copy.remaining} ${copy.today}. ${credits} ${copy.credits}.`}>
    <Coins size={16} />
    <span><b>{freeRemaining} {copy.remaining}</b><small>{credits} {copy.credits} · {copy.today}</small></span>
    <Plus size={15} />
  </Link>;
}
