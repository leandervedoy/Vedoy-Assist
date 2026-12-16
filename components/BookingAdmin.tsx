"use client";

import { Ban, CalendarCheck2, CheckCircle2, ChevronLeft, ChevronRight, Clock3, ExternalLink, LoaderCircle, LogOut, RefreshCw, ShieldCheck, UserPlus, Users } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

type Booking = {
  id: string; reference: string; service: string; name: string; email: string; phone: string;
  preferred_date: string; time_window: string; address: string | null; meeting_place: string | null;
  problem: string; status: string; appointment_at: string | null; admin_notes: string | null;
  staff_member_id: string | null; staff_name: string | null; staff_color: string | null; created_at: string;
};
type StaffMember = { id: string; name: string; email: string; role: string; color: string; active: boolean; created_at: string };
type StaffUnavailability = { id: string; staff_member_id: string; unavailable_date: string; note: string | null; staff_name?: string; staff_color?: string };

const serviceNames: Record<string, string> = { online: "Nett", phone: "Telefon", home: "Hjemmebesøk", public: "Kafé/bibliotek" };
const statusNames: Record<string, string> = { requested: "Ny forespørsel", proposed: "Forslag sendt", confirmed: "Bekreftet", completed: "Fullført", cancelled: "Avlyst" };
const weekdays = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"];

function pad(value: number) { return String(value).padStart(2, "0"); }
function dayKey(date: Date) { return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; }
function calendarLinks(booking: Booking) {
  if (!booking.appointment_at) return null;
  const start = new Date(booking.appointment_at);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const title = `Vedøy hjelp · ${booking.name}`;
  const details = `${booking.reference}\n${serviceNames[booking.service] || booking.service}\nAnsatt: ${booking.staff_name || "Ikke valgt"}\n${booking.problem}`;
  const location = booking.service === "home" ? booking.address || "Avtales" : booking.meeting_place === "library" ? "Haugesund folkebibliotek" : booking.meeting_place === "cafe" ? "Kafé i Haugesund sentrum" : "Avtales";
  const googleDates = `${start.toISOString().replaceAll(/[-:]/g, "").replace(".000", "")}/${end.toISOString().replaceAll(/[-:]/g, "").replace(".000", "")}`;
  return {
    google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${googleDates}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`,
    outlook: `https://outlook.office.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&startdt=${encodeURIComponent(start.toISOString())}&enddt=${encodeURIComponent(end.toISOString())}&body=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`,
  };
}

export function BookingAdmin() {
  const [token, setToken] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [unavailability, setUnavailability] = useState<StaffUnavailability[]>([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [calendarMotion, setCalendarMotion] = useState<"forward" | "backward" | "today">("today");
  const [calendarStaffId, setCalendarStaffId] = useState("all");
  const [selectedDate, setSelectedDate] = useState("");
  const [availabilityStaffId, setAvailabilityStaffId] = useState("");
  const [confirmAvailabilityChange, setConfirmAvailabilityChange] = useState(false);

  useEffect(() => {
    if (!confirmAvailabilityChange) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setConfirmAvailabilityChange(false); };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", closeOnEscape); document.body.style.overflow = ""; };
  }, [confirmAvailabilityChange]);

  async function load(nextToken = token) {
    setLoading(true); setMessage("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch("/api/bookings", { headers: { "x-vedoy-admin-token": nextToken }, signal: controller.signal });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Kunne ikke hente bestillinger.");
      setBookings(result.bookings || []);
      setStaff(result.staff || []);
      setUnavailability(result.unavailability || []);
      setAuthenticated(true);
      sessionStorage.setItem("vedoy-booking-admin-token", nextToken);
    } catch (error) { setMessage(error instanceof DOMException && error.name === "AbortError" ? "Innloggingen tok for lang tid. Kontroller DATABASE_URL i Vercel, og prøv igjen." : error instanceof Error ? error.message : "Noe gikk galt."); }
    finally { window.clearTimeout(timeout); setLoading(false); }
  }

  function login(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void load(token); }

  async function updateBooking(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const appointment = String(data.get("appointmentAt") || "");
    const staffMemberId = String(data.get("staffMemberId") || "");
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const sendProposal = submitter?.value === "proposal";
    if (sendProposal && !appointment) { setMessage("Velg et tidspunkt før du sender forslaget."); return; }
    if (sendProposal && !staffMemberId) { setMessage("Velg en ansatt før du sender forslaget."); return; }
    setMessage("");
    const response = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-vedoy-admin-token": token },
      body: JSON.stringify({ id, status: sendProposal ? "proposed" : data.get("status"), appointmentAt: appointment ? new Date(appointment).toISOString() : null, adminNotes: data.get("adminNotes"), staffMemberId: staffMemberId || null, sendProposal }),
    });
    const result = await response.json();
    if (!response.ok) { setMessage(result.error || "Kunne ikke oppdatere."); return; }
    setBookings(current => current.map(item => item.id === id ? result.booking : item));
    setMessage(result.warning || (sendProposal ? "Tidsforslaget er lagret og sendt til kunden." : "Bestillingen er oppdatert."));
  }

  async function addStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); setMessage("");
    const response = await fetch("/api/bookings/staff", { method: "POST", headers: { "Content-Type": "application/json", "x-vedoy-admin-token": token }, body: JSON.stringify(Object.fromEntries(data)) });
    const result = await response.json();
    if (!response.ok) { setMessage(result.error || "Kunne ikke legge til den ansatte."); return; }
    setStaff(current => [...current, result.member].sort((a, b) => a.name.localeCompare(b.name)));
    form.reset(); setMessage("Den ansatte er lagt til.");
  }

  async function updateStaff(event: FormEvent<HTMLFormElement>, member: StaffMember) {
    event.preventDefault(); const data = new FormData(event.currentTarget); setMessage("");
    const response = await fetch("/api/bookings/staff", { method: "PATCH", headers: { "Content-Type": "application/json", "x-vedoy-admin-token": token }, body: JSON.stringify({ id: member.id, name: data.get("name"), email: data.get("email"), role: data.get("role"), color: data.get("color"), active: data.get("active") === "on" }) });
    const result = await response.json();
    if (!response.ok) { setMessage(result.error || "Kunne ikke oppdatere den ansatte."); return; }
    setStaff(current => current.map(item => item.id === member.id ? result.member : item)); setMessage("Den ansatte er oppdatert.");
  }

  function selectCalendarDate(date: Date) {
    setSelectedDate(dayKey(date));
    if (calendarStaffId !== "all") setAvailabilityStaffId(calendarStaffId);
    else if (!availabilityStaffId) setAvailabilityStaffId(staff.find(member => member.active)?.id || "");
  }

  function moveCalendar(monthOffset: number) {
    setCalendarMotion(monthOffset < 0 ? "backward" : "forward");
    setCalendarMonth(current => new Date(current.getFullYear(), current.getMonth() + monthOffset, 1));
    setSelectedDate("");
  }

  function showCurrentMonth() {
    setCalendarMotion("today");
    setCalendarMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
    setSelectedDate(dayKey(new Date()));
  }

  async function toggleUnavailable() {
    if (!selectedDate || !availabilityStaffId) { setMessage("Velg en ansatt først."); return; }
    const currentlyUnavailable = unavailability.some(item => item.staff_member_id === availabilityStaffId && item.unavailable_date === selectedDate);
    setLoading(true); setMessage("");
    try {
      const response = await fetch("/api/bookings/unavailability", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-vedoy-admin-token": token },
        body: JSON.stringify({ staffMemberId: availabilityStaffId, date: selectedDate, unavailable: !currentlyUnavailable }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Kunne ikke oppdatere tilgjengeligheten.");
      setUnavailability(result.unavailability || []);
      setConfirmAvailabilityChange(false);
      const member = staff.find(item => item.id === availabilityStaffId);
      setMessage(currentlyUnavailable && selectedEmployeeBookings.length
        ? `Den manuelle blokkeringen er fjernet, men ${member?.name || "den ansatte"} er fortsatt opptatt ${selectedDate} på grunn av aktiv booking.`
        : `${member?.name || "Den ansatte"} er nå ${currentlyUnavailable ? "tilgjengelig" : "utilgjengelig"} ${selectedDate}.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Noe gikk galt."); }
    finally { setLoading(false); }
  }

  const calendarAppointments = useMemo(() => bookings.filter(item => item.staff_member_id && (item.status === "requested" || item.status === "proposed" || item.status === "confirmed") && (calendarStaffId === "all" || item.staff_member_id === calendarStaffId)), [bookings, calendarStaffId]);
  const calendarCells = useMemo(() => {
    const first = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const blanks = (first.getDay() + 6) % 7;
    const days = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
    return Array.from({ length: blanks + days }, (_, index) => index < blanks ? null : new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), index - blanks + 1));
  }, [calendarMonth]);
  const bookingDay = (booking: Booking) => booking.appointment_at ? dayKey(new Date(booking.appointment_at)) : booking.preferred_date;
  const appointmentsForDay = (date: Date) => calendarAppointments.filter(item => bookingDay(item) === dayKey(date));
  const unavailableForDay = (date: Date) => unavailability.filter(item => item.unavailable_date === dayKey(date) && (calendarStaffId === "all" || item.staff_member_id === calendarStaffId));
  const busyStaffForDay = (date: Date) => Array.from(new Set(appointmentsForDay(date).map(item => item.staff_member_id).filter(Boolean)));
  const visibleCalendarStaff = staff.filter(member => member.active && (calendarStaffId === "all" || member.id === calendarStaffId));
  const staffAvailabilityForDay = (date: Date) => {
    const busyStaffIds = new Set(busyStaffForDay(date));
    const unavailableStaffIds = new Set(unavailableForDay(date).map(item => item.staff_member_id));
    return visibleCalendarStaff.map(member => ({
      member,
      state: unavailableStaffIds.has(member.id) ? "unavailable" : busyStaffIds.has(member.id) ? "busy" : "available",
    }));
  };
  const selectedEmployeeBookings = selectedDate && availabilityStaffId ? calendarAppointments.filter(item => item.staff_member_id === availabilityStaffId && bookingDay(item) === selectedDate) : [];
  const selectedStaffUnavailable = Boolean(selectedDate && availabilityStaffId && unavailability.some(item => item.staff_member_id === availabilityStaffId && item.unavailable_date === selectedDate));
  const monthTitle = calendarMonth.toLocaleDateString("nb-NO", { month: "long", year: "numeric" });

  if (!authenticated) return <main id="main" className="booking-admin-page"><section className="container booking-admin-login"><div className="booking-success-icon"><ShieldCheck size={35} /></div><span className="eyebrow">Vedøy internt</span><h1>Administrer bestillinger</h1><p>Bruk den hemmelige admin-koden fra Vercel. Koden lagres bare i denne fanen.</p><form onSubmit={login}><label>Admin-kode<input type="password" value={token} onChange={event => setToken(event.target.value)} autoComplete="current-password" required /></label><button disabled={loading}>{loading ? <LoaderCircle className="spin" size={18} /> : <CalendarCheck2 size={18} />} Åpne admin</button></form>{message && <p className="booking-error" role="alert">{message}</p>}</section></main>;

  return <main id="main" className="booking-admin-page"><section className="container booking-admin">
    <header><div><span className="eyebrow">Vedøy internt</span><h1>Teamkalender</h1><p>{bookings.length} forespørsler · {calendarAppointments.length} aktive bookinger</p></div><div><button onClick={() => load()}><RefreshCw size={17} /> Oppdater</button><button onClick={() => { setAuthenticated(false); setBookings([]); setStaff([]); setUnavailability([]); setToken(""); sessionStorage.removeItem("vedoy-booking-admin-token"); }}><LogOut size={17} /> Logg ut</button></div></header>
    {message && <p className="booking-admin-message">{message}</p>}

    <details className="staff-manager"><summary><span><Users size={18} /> Administrer ansatte</span><small>{staff.filter(item => item.active).length} aktive</small></summary><div className="staff-manager-body"><form className="staff-add-form" onSubmit={addStaff}><h2>Legg til ansatt</h2><label>Navn<input name="name" required minLength={2} /></label><label>E-post<input name="email" type="email" required /></label><label>Rolle<input name="role" defaultValue="Teknologihjelper" required /></label><label>Kalenderfarge<input name="color" type="color" defaultValue="#5f8f5c" /></label><button><UserPlus size={16} /> Legg til</button></form><div className="staff-list">{staff.map(member => <form key={member.id} onSubmit={event => updateStaff(event, member)}><input name="color" type="color" defaultValue={member.color} aria-label={`Farge for ${member.name}`} /><label>Navn<input name="name" defaultValue={member.name} required /></label><label>E-post<input name="email" type="email" defaultValue={member.email} required /></label><label>Rolle<input name="role" defaultValue={member.role} required /></label><label className="staff-active"><input name="active" type="checkbox" defaultChecked={member.active} /> Aktiv</label><button>Lagre</button></form>)}</div></div></details>

    <section className="vedoy-calendar" aria-label="Vedøy teamkalender">
      <div className="vedoy-calendar-head"><div><span className="eyebrow">Teamets plan</span><h2>{monthTitle}</h2></div><div className="calendar-controls"><label>Vis ansatt<select value={calendarStaffId} onChange={event => { setCalendarStaffId(event.target.value); if (event.target.value !== "all") setAvailabilityStaffId(event.target.value); }}><option value="all">Alle ansatte</option>{staff.filter(item => item.active).map(member => <option value={member.id} key={member.id}>{member.name}</option>)}</select></label><div className="calendar-nav"><button aria-label="Forrige måned" onClick={() => moveCalendar(-1)}><ChevronLeft size={18} /></button><button onClick={showCurrentMonth}>I dag</button><button aria-label="Neste måned" onClick={() => moveCalendar(1)}><ChevronRight size={18} /></button></div></div></div>
      <div className="staff-legend"><span className="staff-legend-label">Ansattfarger:</span>{staff.filter(item => item.active).map(member => <span key={member.id}><i style={{ background: member.color }} />{member.name}</span>)}<span className="staff-legend-status available">Ledig</span><span className="staff-legend-status busy">Opptatt</span><span className="staff-legend-status unavailable">Ikke ledig</span></div>
      {selectedDate && <div className="calendar-availability-panel"><div><Ban size={19} /><span><b>{selectedDate}</b><small>{selectedEmployeeBookings.length ? `${selectedEmployeeBookings.length} aktiv booking for valgt ansatt. Bookingen må flyttes eller avlyses for å frigjøre tiden.` : "Velg ansatt og bestem om dagen kan bestilles."}</small></span></div><select aria-label="Ansatt for tilgjengelighet" value={availabilityStaffId} onChange={event => setAvailabilityStaffId(event.target.value)}><option value="">Velg ansatt</option>{staff.filter(item => item.active).map(member => <option value={member.id} key={member.id}>{member.name}</option>)}</select><button className={selectedStaffUnavailable ? "make-available" : "make-unavailable"} disabled={loading || !availabilityStaffId} onClick={() => setConfirmAvailabilityChange(true)}>{selectedStaffUnavailable ? selectedEmployeeBookings.length ? "Fjern manuell blokkering" : "Gjør tilgjengelig" : "Marker utilgjengelig"}</button></div>}
      <div key={`${calendarMonth.getFullYear()}-${calendarMonth.getMonth()}`} className={`calendar-month-surface ${calendarMotion}`}>
        <div className="calendar-weekdays">{weekdays.map(day => <span key={day}>{day}</span>)}</div>
        <div className="calendar-grid">{calendarCells.map((date, index) => {
          if (!date) return <div className="calendar-day blank" key={`blank-${index}`} />;
          const dayBookings = appointmentsForDay(date);
          const blocked = unavailableForDay(date);
          const busyCount = busyStaffForDay(date).length;
          const availability = staffAvailabilityForDay(date);
          const availableCount = availability.filter(item => item.state === "available").length;
          const dayLabel = availability.length
            ? availability.map(({ member, state }) => `${member.name}: ${state === "available" ? "ledig" : state === "busy" ? "opptatt" : "ikke ledig"}`).join(", ")
            : "Ingen aktive ansatte er lagt til ennå.";

          return <button type="button" aria-label={`${date.toLocaleDateString("nb-NO")}. ${dayLabel}`} className={`calendar-day ${dayKey(date) === dayKey(new Date()) ? "today" : ""} ${dayKey(date) === selectedDate ? "selected" : ""} ${blocked.length ? "has-unavailability" : ""} ${busyCount ? "has-bookings" : ""} ${availableCount ? "has-open-slots" : ""}`} onClick={() => selectCalendarDate(date)} key={dayKey(date)}>
            <span className="calendar-day-number"><b>{date.getDate()}</b><span className="calendar-day-badges">{availableCount > 0 && <i className="available">{availableCount} ledig</i>}{busyCount > 0 && <i className="busy"><Clock3 size={11} /> {busyCount} opptatt</i>}{blocked.length > 0 && <i className="blocked"><Ban size={11} /> Ikke ledig</i>}</span></span>
            {availability.length > 0 && <span className="calendar-staff-statuses">{availability.map(({ member, state }) => <span className={`calendar-staff-status ${state}`} key={member.id} title={`${member.name}: ${state === "available" ? "ledig" : state === "busy" ? "opptatt" : "ikke ledig"}`}><i style={{ backgroundColor: member.color }} />{member.name}<b>{state === "available" ? "Ledig" : state === "busy" ? "Opptatt" : "Ikke ledig"}</b></span>)}</span>}
            {blocked.map(item => <span className="calendar-unavailable" style={{ borderLeftColor: item.staff_color || "#9a5555" }} key={item.id}><strong>Utilgjengelig</strong> · {item.staff_name}</span>)}
            {dayBookings.map(item => <span className={`calendar-event ${item.status}`} style={{ borderLeftColor: item.staff_color || "#9aa69a" }} title={`${item.staff_name || "Ikke fordelt"} · ${item.name}`} key={item.id}>{item.status === "requested" ? "Forespørsel" : item.status === "proposed" ? "Forslag" : item.appointment_at ? new Date(item.appointment_at).toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" }) : "Bekreftet"} · {item.staff_name || "Ikke fordelt"}</span>)}
          </button>;
        })}</div>
      </div>
      <p className="calendar-note"><b>Blå = opptatt med booking.</b> Rød = manuelt utilgjengelig. Gult = tidsforslag. Grønt = bekreftet. Klikk på en dato for å endre manuell tilgjengelighet.</p>
    </section>

    <div className="booking-admin-list">{bookings.map(booking => { const links = calendarLinks(booking); const availableForBooking = staff.filter(member => member.id === booking.staff_member_id || (member.active && !unavailability.some(item => item.staff_member_id === member.id && item.unavailable_date === booking.preferred_date))); return <article key={booking.id}><div className="booking-admin-card-head"><span className={`booking-status ${booking.status}`}>{statusNames[booking.status]}</span><b>{booking.reference}</b></div><h2>{booking.name}</h2><p className="booking-admin-contact"><a href={`tel:${booking.phone}`}>{booking.phone}</a><a href={`mailto:${booking.email}`}>{booking.email}</a></p><dl><div><dt>Hjelp</dt><dd>{serviceNames[booking.service]}</dd></div><div><dt>Ønsket</dt><dd>{booking.preferred_date} · {booking.time_window}</dd></div>{booking.address && <div><dt>Adresse</dt><dd>{booking.address}</dd></div>}{booking.meeting_place && <div><dt>Møtested</dt><dd>{booking.meeting_place}</dd></div>}</dl><div className="booking-admin-problem">{booking.problem}</div><form onSubmit={event => updateBooking(event, booking.id)}><label>Status<select name="status" defaultValue={booking.status}>{Object.entries(statusNames).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label><label>Ansatt<select name="staffMemberId" defaultValue={booking.staff_member_id || ""}><option value="">Ikke fordelt</option>{availableForBooking.map(member => <option value={member.id} key={member.id}>{member.name}</option>)}</select></label><label><span><Clock3 size={14} /> Tidspunkt</span><input name="appointmentAt" type="datetime-local" defaultValue={booking.appointment_at?.slice(0, 16) || ""} /></label><label className="wide">Internt notat<textarea name="adminNotes" rows={2} defaultValue={booking.admin_notes || ""} /></label><div className="booking-admin-actions"><button type="submit" value="save"><CheckCircle2 size={16} /> Lagre</button><button type="submit" value="proposal" className="proposal-button"><CalendarCheck2 size={16} /> Lagre og send tidsforslag</button></div></form>{links && <div className="calendar-export"><span>Legg i kalender</span><a href={links.google} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Google</a><a href={links.outlook} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Outlook</a></div>}</article>; })}</div>
    {confirmAvailabilityChange && <div className="availability-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setConfirmAvailabilityChange(false); }}><section className="availability-modal" role="dialog" aria-modal="true" aria-labelledby="availability-confirm-title"><div className={selectedStaffUnavailable ? "availability-modal-icon available" : "availability-modal-icon unavailable"}>{selectedStaffUnavailable ? <CalendarCheck2 size={28} /> : <Ban size={28} />}</div><span className="eyebrow">Bekreft endring</span><h2 id="availability-confirm-title">{selectedStaffUnavailable ? selectedEmployeeBookings.length ? "Fjerne manuell blokkering?" : "Gjøre dagen tilgjengelig?" : "Markere dagen utilgjengelig?"}</h2><p><b>{staff.find(item => item.id === availabilityStaffId)?.name}</b> {selectedStaffUnavailable ? selectedEmployeeBookings.length ? "får fjernet den manuelle blokkeringen, men vil fortsatt stå som opptatt på grunn av aktiv booking" : "blir synlig som ledig igjen" : "vil ikke kunne velges av kunder"} den <b>{selectedDate}</b>.</p><div><button autoFocus className="modal-cancel" onClick={() => setConfirmAvailabilityChange(false)}>Avbryt</button><button className={selectedStaffUnavailable ? "modal-confirm available" : "modal-confirm unavailable"} disabled={loading} onClick={() => void toggleUnavailable()}>{loading ? "Lagrer …" : selectedStaffUnavailable ? selectedEmployeeBookings.length ? "Ja, fjern blokkering" : "Ja, gjør tilgjengelig" : "Ja, marker utilgjengelig"}</button></div></section></div>}
  </section></main>;
}
