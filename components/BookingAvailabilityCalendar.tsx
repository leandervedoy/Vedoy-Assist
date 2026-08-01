"use client";

import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Locale = "nb" | "en";
type Staff = { id: string; name: string; role: string; color: string };
type Props = { locale: Locale; minDate: string; maxDate: string; value: string; onChange: (date: string) => void };

const weekday = { nb: ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"], en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] };
const copy = {
  nb: { title: "Velg en ledig dag", all: "Alle hjelpere", available: "ledig", unavailable: "Ikke ledig", loading: "Sjekker kalenderen …", previous: "Forrige måned", next: "Neste måned", filter: "Filtrer hjelper" },
  en: { title: "Choose an available day", all: "All helpers", available: "available", unavailable: "Unavailable", loading: "Checking the calendar …", previous: "Previous month", next: "Next month", filter: "Filter helper" },
};

function monthKey(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`; }
function dateFromKey(value: string) { const [year, month, day] = value.split("-").map(Number); return new Date(year, month - 1, day); }
function addMonths(value: string, offset: number) { const date = dateFromKey(`${value}-01`); date.setMonth(date.getMonth() + offset); return monthKey(date); }

export function BookingAvailabilityCalendar({ locale, minDate, maxDate, value, onChange }: Props) {
  const [month, setMonth] = useState(() => monthKey(new Date()));
  const [availability, setAvailability] = useState<Record<string, Staff[]>>({});
  const [loading, setLoading] = useState(false);
  const [staffFilter, setStaffFilter] = useState("all");
  const t = copy[locale];

  useEffect(() => { if (value) setMonth(value.slice(0, 7)); }, [value]);
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/bookings/availability?month=${month}`).then(result => result.ok ? result.json() : { availability: {} }).then(result => { if (active) setAvailability(result.availability || {}); }).catch(() => { if (active) setAvailability({}); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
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

  return <section className="booking-date-calendar" aria-label={t.title}>
    <div className="booking-date-calendar-head"><div><b>{t.title}</b><small>{dateFromKey(`${month}-01`).toLocaleDateString(locale === "nb" ? "nb-NO" : "en-GB", { month: "long", year: "numeric" })}</small></div><div><button type="button" aria-label={t.previous} disabled={!canGoPrevious} onClick={() => setMonth(current => addMonths(current, -1))}><ChevronLeft size={17} /></button><button type="button" aria-label={t.next} disabled={!canGoNext} onClick={() => setMonth(current => addMonths(current, 1))}><ChevronRight size={17} /></button></div></div>
    <label className="booking-calendar-filter">{t.filter}<select value={staffFilter} onChange={event => setStaffFilter(event.target.value)}><option value="all">{t.all}</option>{staff.map(member => <option value={member.id} key={member.id}>{member.name}</option>)}</select></label>
    <div className="booking-calendar-weekdays">{weekday[locale].map(day => <span key={day}>{day}</span>)}</div>
    <div className="booking-calendar-grid">{cells.map((date, index) => {
      if (!date) return <span className="booking-calendar-day blank" key={`blank-${index}`} />;
      const available = availability[date] || [];
      const matching = staffFilter === "all" ? available : available.filter(member => member.id === staffFilter);
      const outsideRange = (minDate && date < minDate) || (maxDate && date > maxDate);
      const open = matching.length > 0;
      const selected = date === value;
      return <button type="button" key={date} className={`booking-calendar-day ${open ? "open" : "closed"} ${selected ? "selected" : ""}`} disabled={outsideRange || !open || loading} onClick={() => onChange(date)}><b>{date.slice(-2)}</b><small>{open ? staffFilter === "all" ? `${matching.length} ${t.available}` : `${matching[0].name} · ${t.available}` : t.unavailable}</small>{staffFilter === "all" && open && <span>{matching.slice(0, 3).map(member => <i key={member.id} title={member.name} style={{ backgroundColor: member.color }} />)}</span>}</button>;
    })}</div>
    {loading && <p className="booking-calendar-loading"><LoaderCircle size={14} /> {t.loading}</p>}
  </section>;
}
