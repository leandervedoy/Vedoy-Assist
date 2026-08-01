"use client";

import { CheckCircle2, LoaderCircle, LockKeyhole } from "lucide-react";
import { FormEvent, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export function PasswordReset() {
  const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [done, setDone] = useState(false);
  async function submit(event: FormEvent) { event.preventDefault(); const supabase = supabaseBrowser(); if (!supabase) return; setBusy(true); const { error } = await supabase.auth.updateUser({ password }); setBusy(false); if (error) setMessage("Lenken er utløpt eller passordet kunne ikke lagres."); else { setDone(true); setMessage("Passordet er oppdatert. Du er nå logget inn."); } }
  return <main id="main" className="login-page"><section className="login-card"><div className="login-icon"><LockKeyhole size={30} /></div><span className="eyebrow">Vedøy Login</span><h1>Lag nytt passord</h1><p>Velg et passord på minst 8 tegn.</p>{!done && <form onSubmit={submit}><label>Nytt passord<input type="password" value={password} onChange={event => setPassword(event.target.value)} minLength={8} autoComplete="new-password" required /></label><button disabled={busy}>{busy ? <LoaderCircle className="spin" size={17} /> : <LockKeyhole size={17} />} Lagre passord</button></form>}{message && <p className={`login-message ${done ? "sent" : "error"}`}>{done && <CheckCircle2 size={17} />}{message}</p>}{done && <a className="cta" href="/account">Gå til kontoen</a>}</section></main>;
}
