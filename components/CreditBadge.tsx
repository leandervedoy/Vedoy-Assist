"use client";

import Link from "next/link";
import { Coins, Plus } from "lucide-react";
import { useEffect, useState } from "react";

type Balance = { freeRemaining: number; credits: number };

export function CreditBadge() {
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
  return <Link className="credit-badge" href="/credits" title="Kjøp flere Vedi-poeng">
    <Coins size={16} />
    <span><b>{balance?.credits ?? 0} poeng</b><small>{balance?.freeRemaining ?? "–"}/10 gratis</small></span>
    <Plus size={15} />
  </Link>;
}
