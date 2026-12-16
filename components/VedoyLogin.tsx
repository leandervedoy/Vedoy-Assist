"use client";

import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, ShieldCheck, UserPlus } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { authErrorMessage } from "@/lib/authMessages";

type Mode = "login" | "register" | "forgot";

export function VedoyLogin() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const error = params.get("error");
    if (params.get("mode") === "register") setMode("register");
    if (error) { setState("error"); setMessage("Innloggingslenken var ugyldig eller utløpt. Prøv igjen."); }
  }, []);

  function switchMode(next: Mode) { setMode(next); setState("idle"); setMessage(""); setRegisteredEmail(""); setPassword(""); }

  async function submit(event: FormEvent) {
    event.preventDefault(); const supabase = supabaseBrowser();
    if (!supabase) { setState("error"); setMessage("Vedøy Login er ikke konfigurert ennå."); return; }
    setState("sending"); setMessage("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback?next=/reset-password` });
        if (error) throw error;
        setState("sent"); setMessage("Vi har sendt en sikker lenke for å lage et nytt passord."); return;
      }
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name.trim() }, emailRedirectTo: `${location.origin}/auth/callback?next=/account?verified=1` } });
        if (error) throw error;
        if (!data.user || data.user.identities?.length === 0) { setState("error"); setMessage("Denne e-postadressen er allerede registrert. Logg inn eller velg Glemt passord."); return; }
        if (data.session) location.assign("/account?welcome=1");
        else { setRegisteredEmail(email); setState("sent"); setMessage("Kontoen er registrert. Bekreft e-posten for å aktivere innloggingen."); }
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      localStorage.setItem("vedoy-session-mode", remember ? "remember" : "session");
      if (!remember) sessionStorage.setItem("vedoy-session-active", "true");
      const requestedNext = new URLSearchParams(location.search).get("next");
      const safeNext = requestedNext?.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/account";
      location.assign(safeNext === "/account" ? "/account?login=1" : safeNext);
    } catch (error) {
      setState("error");
      setMessage(authErrorMessage(error instanceof Error ? error.message : "unknown"));
    } finally { setState(current => current === "sending" ? "idle" : current); }
  }

  return <main id="main" className="login-page"><section className="login-card auth-card">
    <div className="login-icon">{mode === "register" ? <UserPlus size={30} /> : <ShieldCheck size={30} />}</div>
    <span className="eyebrow">Vedøy Login</span>
    <h1>{mode === "register" ? "Opprett Vedøy-konto" : mode === "forgot" ? "Nytt passord" : "Velkommen tilbake"}</h1>
    <p>{mode === "register" ? "Én konto gir tilgang til kurs og fremtidige Vedøy-tjenester." : mode === "forgot" ? "Skriv e-posten din, så sender vi en sikker tilbakestillingslenke." : "Logg inn for å fortsette til kursene og kontoen din."}</p>
    {!configured && <div className="service-state unavailable"><b>Ikke satt opp ennå.</b><span>Legg inn Supabase URL og Publishable key i Vercel.</span></div>}
    {mode !== "forgot" && <div className="auth-tabs" role="tablist"><button type="button" className={mode === "login" ? "active" : ""} onClick={() => switchMode("login")}>Logg inn</button><button type="button" className={mode === "register" ? "active" : ""} onClick={() => switchMode("register")}>Registrer</button></div>}
    <form onSubmit={submit}>
      {mode === "register" && <label>Navn<input value={name} onChange={event => setName(event.target.value)} autoComplete="name" required minLength={2} /></label>}
      <label>E-postadresse<div className="auth-input"><Mail size={17} /><input type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" placeholder="navn@epost.no" required /></div></label>
      {mode !== "forgot" && <label>Passord<div className="auth-input"><LockKeyhole size={17} /><input type={showPassword ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={8} required /><button type="button" aria-label={showPassword ? "Skjul passord" : "Vis passord"} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{mode === "register" && <small>Minst 8 tegn.</small>}</label>}
      {mode === "login" && <div className="auth-options"><label className="remember-check"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} /> Husk meg på denne enheten</label><button type="button" onClick={() => switchMode("forgot")}>Glemt passord?</button></div>}
      <button className="auth-submit" disabled={!configured || state === "sending"}>{state === "sending" ? <LoaderCircle className="spin" size={17} /> : mode === "register" ? <UserPlus size={17} /> : <ShieldCheck size={17} />}{state === "sending" ? "Vennligst vent …" : mode === "register" ? "Opprett konto" : mode === "forgot" ? "Send tilbakestillingslenke" : "Logg inn"}</button>
    </form>
    {mode === "forgot" && <button className="auth-back" onClick={() => switchMode("login")}>Tilbake til innlogging</button>}
    {message && <div className={`login-message ${state}`} role="status">{state === "sent" && <CheckCircle2 size={20} />}<span><b>{state === "sent" ? "Registrering fullført" : "Kunne ikke logge inn"}</b>{message}{registeredEmail && <small>Sendt til {registeredEmail}. Sjekk også søppelpost.</small>}</span></div>}
    <small>Ved å fortsette godtar du <Link href="/terms">vilkårene</Link> og <Link href="/privacy">personvernerklæringen</Link>.</small>
  </section></main>;
}
