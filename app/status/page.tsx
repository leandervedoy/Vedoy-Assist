"use client";

import { Activity, CheckCircle2, CircleAlert, LoaderCircle, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { SiteChrome } from "@/components/SiteChrome";

type Health = { overall: "operational" | "degraded"; checkedAt: string; services: Record<string, string> };
const labels: Record<string, string> = { website: "Nettside", database: "Database", chat: "Vedi KI", payments: "Betalinger" };
const names: Record<string, string> = { operational: "I drift", configured: "Konfigurert – sjekkes ved bruk", degraded: "Redusert", unavailable: "Ikke tilgjengelig", not_configured: "Ikke konfigurert", demo: "Demomodus" };

export default function StatusPage() {
  const [health, setHealth] = useState<Health | null>(null); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { setLoading(true); try { const response = await fetch("/api/status", { cache: "no-store" }); const result = await response.json(); setHealth(result); } catch { setHealth({ overall: "degraded", checkedAt: new Date().toISOString(), services: { website: "operational", database: "unavailable", chat: "unavailable", payments: "unavailable" } }); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  return <SiteChrome><main id="main" className="status-page"><section className="container status-card"><span className="eyebrow"><Activity size={15} /> Driftsstatus</span><h1>Systemstatus</h1><p>Her ser du om Vedøy Assist sine tjenester er tilgjengelige.</p>{loading && <div className="service-state loading"><LoaderCircle className="spin" size={18} /> Sjekker tjenestene …</div>}{health && <><div className={`overall-status ${health.overall}`}><span>{health.overall === "operational" ? <CheckCircle2 size={24} /> : <CircleAlert size={24} />}</span><div><b>{health.overall === "operational" ? "Nettstedet og databasen er i drift" : "En eller flere tjenester har problemer"}</b><small>Eksterne tjenester testes når de brukes · Sist sjekket {new Date(health.checkedAt).toLocaleString("nb-NO")}</small></div></div><div className="service-grid">{Object.entries(health.services).map(([name, state]) => <article key={name}><span className={`status-dot ${state}`} /><div><b>{labels[name]}</b><small>{names[state] || state}</small></div></article>)}</div></>}<button className="status-refresh" onClick={() => void load()} disabled={loading}><RefreshCw className={loading ? "spin" : ""} size={16} /> Oppdater status</button></section></main></SiteChrome>;
}
