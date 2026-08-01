"use client";

import { CheckCircle2, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export function VedoyLogin() {
  const [email, setEmail] = useState(""); const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle"); const [message, setMessage] = useState("");
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  async function submit(event: FormEvent) {
    event.preventDefault(); const supabase = supabaseBrowser();
    if (!supabase) { setState("error"); setMessage("Vedøy Login er ikke konfigurert ennå."); return; }
    setState("sending"); setMessage("");
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/auth/callback?next=/account` } });
    if (error) { setState("error"); setMessage("Kunne ikke sende innloggingslenken. Prøv igjen."); return; }
    setState("sent"); setMessage("Sjekk e-posten din og åpne lenken for å logge inn.");
  }
  return <main id="main" className="login-page"><section className="login-card"><div className="login-icon"><ShieldCheck size={30} /></div><span className="eyebrow">Vedøy Login</span><h1>Én konto for Vedøy.</h1><p>Logg inn trygt med en engangslenke på e-post. Samme konto kan etter hvert brukes på Vedøy Assist, Academy og andre Vedøy-tjenester.</p>{!configured && <div className="service-state unavailable"><b>Ikke satt opp ennå.</b><span>Legg inn Supabase URL og Publishable key i Vercel for å aktivere innlogging.</span></div>}<form onSubmit={submit}><label>E-postadresse<input type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" placeholder="navn@epost.no" required disabled={!configured || state === "sending"} /></label><button disabled={!configured || state === "sending"}>{state === "sending" ? <LoaderCircle className="spin" size={17} /> : <Mail size={17} />}{state === "sending" ? "Sender lenke …" : "Send meg en innloggingslenke"}</button></form>{message && <p className={`login-message ${state}`}>{state === "sent" && <CheckCircle2 size={17} />}{message}</p>}<small>Ingen passord. Ved å fortsette godtar du Vedøys vilkår og personvern.</small></section></main>;
}
