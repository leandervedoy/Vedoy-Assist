"use client";

import { CalendarCheck2, CheckCircle2, Clock3, LoaderCircle, LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";

type Booking = {
  id: string; reference: string; service: string; name: string; email: string; phone: string;
  preferred_date: string; time_window: string; address: string | null; meeting_place: string | null;
  problem: string; status: string; appointment_at: string | null; admin_notes: string | null; created_at: string;
};

const serviceNames: Record<string, string> = { online: "Nett", phone: "Telefon", home: "Hjemmebesøk", public: "Kafé/bibliotek" };
const statusNames: Record<string, string> = { requested: "Ny forespørsel", confirmed: "Bekreftet", completed: "Fullført", cancelled: "Avlyst" };

export function BookingAdmin() {
  const [token, setToken] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function load(nextToken = token) {
    setLoading(true); setMessage("");
    try {
      const response = await fetch("/api/bookings", { headers: { "x-vedoy-admin-token": nextToken } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Kunne ikke hente bestillinger.");
      setBookings(result.bookings);
      sessionStorage.setItem("vedoy-booking-admin-token", nextToken);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Noe gikk galt."); }
    finally { setLoading(false); }
  }

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load(token);
  }

  async function update(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const appointment = String(data.get("appointmentAt") || "");
    setMessage("");
    const response = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-vedoy-admin-token": token },
      body: JSON.stringify({ id, status: data.get("status"), appointmentAt: appointment ? new Date(appointment).toISOString() : null, adminNotes: data.get("adminNotes") }),
    });
    const result = await response.json();
    if (!response.ok) { setMessage(result.error || "Kunne ikke oppdatere."); return; }
    setBookings(current => current.map(item => item.id === id ? result.booking : item));
    setMessage("Bestillingen er oppdatert.");
  }

  if (!bookings.length) return <main id="main" className="booking-admin-page"><section className="container booking-admin-login"><div className="booking-success-icon"><ShieldCheck size={35} /></div><span className="eyebrow">Vedøy internt</span><h1>Administrer bestillinger</h1><p>Bruk den hemmelige admin-koden fra Vercel. Koden lagres bare i denne fanen.</p><form onSubmit={login}><label>Admin-kode<input type="password" value={token} onChange={event => setToken(event.target.value)} autoComplete="current-password" required /></label><button disabled={loading}>{loading ? <LoaderCircle className="spin" size={18} /> : <CalendarCheck2 size={18} />} Åpne bestillinger</button></form>{message && <p className="booking-error" role="alert">{message}</p>}</section></main>;

  return <main id="main" className="booking-admin-page"><section className="container booking-admin"><header><div><span className="eyebrow">Vedøy internt</span><h1>Bestillinger</h1><p>{bookings.length} forespørsler</p></div><div><button onClick={() => load()}><RefreshCw size={17} /> Oppdater</button><button onClick={() => { setBookings([]); setToken(""); sessionStorage.removeItem("vedoy-booking-admin-token"); }}><LogOut size={17} /> Logg ut</button></div></header>{message && <p className="booking-admin-message">{message}</p>}<div className="booking-admin-list">{bookings.map(booking => <article key={booking.id}><div className="booking-admin-card-head"><span className={`booking-status ${booking.status}`}>{statusNames[booking.status]}</span><b>{booking.reference}</b></div><h2>{booking.name}</h2><p className="booking-admin-contact"><a href={`tel:${booking.phone}`}>{booking.phone}</a><a href={`mailto:${booking.email}`}>{booking.email}</a></p><dl><div><dt>Hjelp</dt><dd>{serviceNames[booking.service]}</dd></div><div><dt>Ønsket</dt><dd>{booking.preferred_date} · {booking.time_window}</dd></div>{booking.address && <div><dt>Adresse</dt><dd>{booking.address}</dd></div>}{booking.meeting_place && <div><dt>Møtested</dt><dd>{booking.meeting_place}</dd></div>}</dl><div className="booking-admin-problem">{booking.problem}</div><form onSubmit={event => update(event, booking.id)}><label>Status<select name="status" defaultValue={booking.status}>{Object.entries(statusNames).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label><label><span><Clock3 size={14} /> Bekreftet tidspunkt</span><input name="appointmentAt" type="datetime-local" defaultValue={booking.appointment_at?.slice(0, 16) || ""} /></label><label className="wide">Internt notat<textarea name="adminNotes" rows={2} defaultValue={booking.admin_notes || ""} /></label><button><CheckCircle2 size={16} /> Lagre</button></form></article>)}</div></section></main>;
}
