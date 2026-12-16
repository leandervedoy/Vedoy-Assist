"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Locale = "nb" | "en";
type Staff = { id: string; name: string; role: string; color: string };
type Props = { locale: Locale; minDate: string; maxDate: string; value: string; onChange: (date: string) => void };

const weekday = { nb: ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"], en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] };
const copy = {
  nb: { title: "Velg en ledig dag", all: "Alle hjelpere", available: "ledig", unavailable: "Ikke ledig", loading: "Sjekker kalenderen …", previous: "Forrige måned", next: "Neste måned", filter: "Filtrer hjelper", empty: "Ingen ledige tider", error: "Kunne ikke laste kalenderen", contact: "Gå til kontaktsiden" },
  en: { title: "Choose an available day", all: "All helpers", available: "available", unavailable: "Unavailable", loading: "Checking the calendar …", previous: "Previous month", next: "Next month", filter: "Filter helper", empty: "No available times", error: "Could not load the calendar", contact: "Go to the contact page" },
};

function monthKey(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`; }
function dateFromKey(value: string) { const [year, month, day] = value.split("-").map(Number); return new Date(year, month - 1, day); }
function addMonths(value: string, offset: number) { const date = dateFromKey(`${value}-01`); date.setMonth(date.getMonth() + offset); return monthKey(date); }

export function BookingAvailabilityCalendar({ locale, minDate, maxDate, value, onChange }: Props) {
  const [month, setMonth] = useState(() => monthKey(new Date()));
  const [result, setResult] = useState<{ month: string; availability: Record<string, Staff[]> | null }>();
  const loading = result?.month !== month;
  const failed = !loading && result.availability === null;
  const availability = useMemo(() => result?.month === month ? result.availability ?? {} : {}, [month, result]);
  const [staffFilter, setStaffFilter] = useState("all");
  const t = copy[locale];

  useEffect(() => { if (value) setMonth(value.slice(0, 7)); }, [value]);
  useEffect(() => {
    const request = new AbortController();
    async function loadMonth() {
      try {
        const response = await fetch("/api/bookings/availability?month=" + month, { signal: request.signal });
        if (!response.ok) throw new Error("Calendar unavailable");
        const { availability } = await response.json();
        if (!availability || typeof availability !== "object" || Array.isArray(availability) ||
            !Object.values(availability).every(Array.isArray)) {
          throw new Error("Invalid availability");
        }
        if (!request.signal.aborted) setResult({ month, availability });
      } catch {
        if (!request.signal.aborted) setResult({ month, availability: null });
      }
    }
    void loadMonth();
    return () => request.abort();
  }, [month]);

  const staff = useMemo(() => Object.values(availability).flat().reduce<Staff[]>((all, member) => all.some(item => item.id === member.id) ? all : [...all, member], []), [availability]);
  const cells = useMemo(() => {
    const [year, number] = month.split("-").map(Number);
    const first = new Date(year, number - 1, 1);
    const blanks = (first.getDay() + 6) % 7;
    const count = new Date(year, number, 0).getDate();
    return Array.from({ length: blanks + count }, (_, index) => index < blanks ? "" : `${month}-${String(index - blanks + 1).padStart(2, "0")}`);
  }, [month]);
  const canGoPrevious = !minDate || addMonths(month, -1) >= minDate.slice(0, 7);
  const canGoNext = !maxDate || addMonths(month, 1) <= maxDate.slice(0, 7);

  function matchingStaff(date: string) {
    const available = availability[date] ?? [];
    return staffFilter === "all" ? available : available.filter(member => member.id === staffFilter);
  }

  const hasAvailability = cells.some(date => date && (!minDate || date >= minDate) &&
    (!maxDate || date <= maxDate) && matchingStaff(date).length > 0);

  function changeMonth(offset: number) {
    setStaffFilter("all");
    setMonth(current => addMonths(current, offset));
  }

  return <section className="booking-date-calendar" aria-label={t.title}>
    <div className="booking-date-calendar-head"><div><b>{t.title}</b><small>{dateFromKey(`${month}-01`).toLocaleDateString(locale === "nb" ? "nb-NO" : "en-GB", { month: "long", year: "numeric" })}</small></div><div><button type="button" aria-label={t.previous} disabled={!canGoPrevious} onClick={() => changeMonth(-1)}><ChevronLeft size={17} /></button><button type="button" aria-label={t.next} disabled={!canGoNext} onClick={() => changeMonth(1)}><ChevronRight size={17} /></button></div></div>
    {!loading && !failed && <>\n    <label className="booking-calendar-filter">{t.filter}<select value={staffFilter} onChange={event => setStaffFilter(event.target.value)}><option value="all">{t.all}</option>{staff.map(member => <option value={member.id} key={member.id}>{member.name}</option>)}</select></label>
    <div className="booking-calendar-weekdays">{weekday[locale].map(day => <span key={day}>{day}</span>)}</div>
    <div className="booking-calendar-grid">{cells.map((date, index) => {
      if (!date) return <span className="booking-calendar-day blank" key={`blank-${index}`} />;
      const matching = matchingStaff(date);
      const outsideRange = (minDate && date < minDate) || (maxDate && date > maxDate);
      const open = matching.length > 0;
      const selected = date === value;
      return <button type="button" key={date} className={`booking-calendar-day ${open ? "open" : "closed"} ${selected ? "selected" : ""}`} aria-pressed={selected} disabled={Boolean(outsideRange) || !open} onClick={() => onChange(date)}><b>{date.slice(-2)}</b><small>{open ? staffFilter === "all" ? `${matching.length} ${t.available}` : `${matching[0].name} · ${t.available}` : t.unavailable}</small>{staffFilter === "all" && open && <span>{matching.slice(0, 3).map(member => <i key={member.id} title={member.name} style={{ backgroundColor: member.color }} />)}</span>}</button>;
    })}</div>
    </>}
    <div role="status">
      {loading && <p className="booking-calendar-loading"><LoaderCircle size={14} /> {t.loading}</p>}
      {failed && <p className="booking-calendar-message">{t.error}</p>}
      {!loading && !failed && !hasAvailability && <p className="booking-calendar-message">{t.empty}</p>}
    </div>
    <p className="booking-calendar-contact">
      <Link href="/contact">{t.contact}</Link>
      {(failed || (!loading && !hasAvailability)) && <a href="mailto:support@vedoy.no">support@vedoy.no</a>}
    </p>
  </section>;
}
