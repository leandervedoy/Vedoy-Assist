"use client";

import Link from "next/link";
import { BookingAvailabilityCalendar } from "@/components/BookingAvailabilityCalendar";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock3, Coffee, House, MapPin, MonitorUp, PhoneCall, ShieldCheck, UserRoundCheck } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

type Locale = "nb" | "en";
type Service = "online" | "phone" | "home" | "public";
type StaffOption = { id: string; name: string; role: string; color: string };

const copy = {
  nb: {
    eyebrow: "Hjelp fra et ekte menneske",
    title: "Bestill personlig teknologihjelp",
    intro: "Velg hvordan og når du ønsker hjelp.",
    priceTitle: "Pris før du takker ja",
    priceBody: "Det er gratis å sende en forespørsel. Vi oppgir hva hjelpen omfatter og totalprisen, inkludert eventuelle tillegg, før du bestemmer deg. Skjemaet tar ingen betaling.",
    policyNotice: "Vi bruker opplysningene til å behandle forespørselen og kontakte deg.",
    terms: "Vilkår for personlig hjelp", privacy: "Personvern",
    services: {
      online: ["Hjelp via nett", "Videosamtale og trygg skjermdeling. Du bestemmer alltid hva som deles."],
      phone: ["Hjelp på telefon", "Rolig veiledning steg for steg mens du bruker enheten din."],
      home: ["Hjemmebesøk", "Personlig hjelp hjemme hos deg i Haugesund."],
      public: ["Kafé eller bibliotek", "Møt oss på Haugesund folkebibliotek eller en kafé i sentrum."],
    },
    formTitle: "Fortell hva du trenger hjelp med",
    name: "Navn", email: "E-post", phone: "Telefonnummer", date: "Ønsket dato", time: "Når passer det best?",
    staff: "Ønsket hjelper", noPreference: "Ingen preferanse", noStaff: "Ingen ansatte er ledige denne dagen. Velg en annen dato.", loadingStaff: "Sjekker hvem som er ledig …",
    times: { morning: "Formiddag (09–12)", day: "Dagtid (12–16)", evening: "Ettermiddag (16–19)" },
    address: "Adresse i Haugesund", place: "Ønsket møtested",
    places: { library: "Haugesund folkebibliotek", cafe: "Kafé i Haugesund sentrum", decide_later: "Avtales senere" },
    problem: "Hva trenger du hjelp med?", problemHint: "For eksempel hvilken enhet du bruker, hva du prøver å gjøre og eventuell feilmelding.",
    consent: "Jeg ber Vedøy kontakte meg om denne forespørselen.",
    submit: "Send forespørsel", sending: "Sender …", safety: "Ikke send passord, engangskoder, PIN eller kortinformasjon.",
    error: "Noe gikk galt. Prøv igjen.", direct: "Kontakt Vedøy direkte",
    successTitle: "Forespørselen er mottatt", successBody: "Vedøy kontakter deg for å bekrefte tidspunkt og praktiske detaljer.", reference: "Referanse", another: "Send en ny forespørsel",
    steps: [["1", "Velg hjelp", "Nett, telefon, hjemme eller offentlig møtested."], ["2", "Vedøy bekrefter", "Vi følger opp forespørselen din."], ["3", "Vi løser det sammen", "Rolig hjelp uten at du må dele hemmelige opplysninger."]],
  },
  en: {
    eyebrow: "Help from a real person",
    title: "Book personal technology support",
    intro: "Choose how and when you would like help.",
    priceTitle: "See the price before you agree",
    priceBody: "Sending a request is free. We explain what the support covers and give you the total price, including any extra charges, before you decide. This form takes no payment.",
    policyNotice: "We use your details to handle your request and contact you.",
    terms: "Personal support terms", privacy: "Privacy",
    services: {
      online: ["Online help", "Video call and safe screen sharing. You always control what is shared."],
      phone: ["Phone support", "Calm step-by-step guidance while you use your device."],
      home: ["Home visit", "Personal help at your home in Haugesund."],
      public: ["Café or library", "Meet at Haugesund public library or a café in the city centre."],
    },
    formTitle: "Tell us what you need help with",
    name: "Name", email: "Email", phone: "Phone number", date: "Preferred date", time: "What time works best?",
    staff: "Preferred helper", noPreference: "No preference", noStaff: "No staff are available on this date. Choose another date.", loadingStaff: "Checking availability …",
    times: { morning: "Morning (09–12)", day: "Daytime (12–16)", evening: "Afternoon (16–19)" },
    address: "Address in Haugesund", place: "Preferred meeting place",
    places: { library: "Haugesund public library", cafe: "Café in Haugesund city centre", decide_later: "Decide later" },
    problem: "What do you need help with?", problemHint: "For example, the device you use, what you are trying to do and any error message.",
    consent: "I am asking Vedøy to contact me about this request.",
    submit: "Send request", sending: "Sending …", safety: "Never send passwords, one-time codes, PINs or card details.",
    error: "Something went wrong. Please try again.", direct: "Contact Vedøy directly",
    successTitle: "Your request has been received", successBody: "Vedøy will contact you to confirm the time and practical details.", reference: "Reference", another: "Send another request",
    steps: [["1", "Choose support", "Online, phone, home or a public meeting place."], ["2", "Vedøy confirms", "We follow up on your request."], ["3", "We solve it together", "Calm support without sharing secret information."]],
  },
} as const;

const serviceIcons = { online: MonitorUp, phone: PhoneCall, home: House, public: Coffee };

function isoDate(date: Date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

export function BookingForm() {
  const [locale, setLocale] = useState<Locale>("nb");
  const [service, setService] = useState<Service>("online");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [dateRange, setDateRange] = useState({ min: "", max: "" });
  const [preferredDate, setPreferredDate] = useState("");
  const [availableStaff, setAvailableStaff] = useState<StaffOption[]>([]);
  const [staffResult, setStaffResult] = useState<{ date: string; ok: boolean }>();
  const staffLoading = preferredDate !== "" && staffResult?.date !== preferredDate;
  const staffLoaded = !staffLoading && staffResult?.date === preferredDate && staffResult.ok;
  const staffFailed = !staffLoading && staffResult?.date === preferredDate && !staffResult.ok;
  const text = copy[locale];

  useEffect(() => {
    setLocale(localStorage.getItem("vedoy-locale") === "en" ? "en" : "nb");
    const onLanguage = (event: Event) => setLocale((event as CustomEvent<Locale>).detail);
    window.addEventListener("vedoy-language-change", onLanguage);
    const min = new Date();
    const max = new Date();
    max.setMonth(max.getMonth() + 6);
    setDateRange({ min: isoDate(min), max: isoDate(max) });
    return () => window.removeEventListener("vedoy-language-change", onLanguage);
  }, []);

  const services = useMemo(() => Object.keys(serviceIcons) as Service[], []);

  useEffect(() => {
    if (!preferredDate) return;
    const request = new AbortController();

    async function loadAvailability() {
      try {
        const response = await fetch("/api/bookings/availability?date=" + encodeURIComponent(preferredDate), { signal: request.signal });
        if (!response.ok) throw new Error("Availability unavailable");
        const { staff } = await response.json();
        if (!Array.isArray(staff)) throw new Error("Invalid staff availability");
        if (!request.signal.aborted) {
          setAvailableStaff(staff);
          setStaffResult({ date: preferredDate, ok: true });
        }
      } catch {
        if (!request.signal.aborted) setStaffResult({ date: preferredDate, ok: false });
      }
    }

    void loadAvailability();
    return () => request.abort();
  }, [preferredDate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service,
          name: data.get("name"), email: data.get("email"), phone: data.get("phone"),
          preferredDate: data.get("preferredDate"), timeWindow: data.get("timeWindow"), staffMemberId: data.get("staffMemberId") || undefined,
          address: data.get("address") || "", meetingPlace: data.get("meetingPlace") || undefined,
          problem: data.get("problem"), locale, consent: data.get("requestContact") === "on",
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || text.error);
      setReference(result.reference);
      setPreferredDate("");
      setAvailableStaff([]);
      setStaffResult(undefined);
      form.reset();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : text.error);
    } finally {
      setPending(false);
    }
  }

  if (reference) {
    return <main id="main" className="booking-page"><section className="container booking-success reveal"><div className="booking-success-icon"><CheckCircle2 size={42} /></div><span className="eyebrow">Vedøy Assist</span><h1>{text.successTitle}</h1><p>{text.successBody}</p><div className="booking-reference"><span>{text.reference}</span><strong>{reference}</strong></div><button onClick={() => setReference("")}>{text.another}</button></section></main>;
  }

  return (
    <main id="main" className="booking-page">
      <section className="container booking-hero reveal">
        <div>
          <span className="eyebrow"><UserRoundCheck size={17} /> {text.eyebrow}</span>
          <h1>{text.title}</h1>
          <p>{text.intro}</p>
          <aside className="booking-price" aria-labelledby="booking-price-title">
            <h2 id="booking-price-title">{text.priceTitle}</h2>
            <p>{text.priceBody}</p>
            <Link href="/terms">{text.terms}</Link>
          </aside>
        </div>
        <div className="booking-steps">{text.steps.map(([number, title, body]) => <div key={number}><span>{number}</span><p><b>{title}</b><small>{body}</small></p></div>)}</div>
      </section>

      <section className="container booking-shell reveal reveal-delay">
        <div className="booking-service-panel">
          <span className="section-kicker">1 · {locale === "nb" ? "Velg hvordan" : "Choose how"}</span>
          <div className="booking-service-grid">{services.map(option => { const Icon = serviceIcons[option]; const [title, description] = text.services[option]; return <button type="button" key={option} className={service === option ? "active" : ""} aria-pressed={service === option} onClick={() => setService(option)}><span><Icon size={22} /></span><b>{title}</b><small>{description}</small><i><CheckCircle2 size={17} /></i></button>; })}</div>
          <aside className="booking-safety"><ShieldCheck size={21} /><p><b>{locale === "nb" ? "Trygg bestilling" : "Safe booking"}</b><span>{text.safety}</span></p></aside>
        </div>

        <form className="booking-request-form" onSubmit={submit}>
          <div className="booking-form-heading"><span className="section-kicker">2 · {locale === "nb" ? "Dine opplysninger" : "Your details"}</span><h2>{text.formTitle}</h2></div>
          <p className="booking-data-notice">{text.policyNotice} <Link href="/privacy">{text.privacy}</Link></p>
          <div className="booking-fields">
            <label>{text.name}<input name="name" autoComplete="name" required minLength={2} maxLength={80} /></label>
            <label>{text.phone}<input name="phone" type="tel" autoComplete="tel" required minLength={6} maxLength={30} /></label>
            <label className="wide">{text.email}<input name="email" type="email" autoComplete="email" required maxLength={160} /></label>
            <input name="preferredDate" type="hidden" value={preferredDate} required />
            <div className="wide"><BookingAvailabilityCalendar locale={locale} minDate={dateRange.min} maxDate={dateRange.max} value={preferredDate} onChange={date => { if (date !== preferredDate) { setStaffResult(undefined); setPreferredDate(date); } }} /></div>
            <label><span><Clock3 size={16} /> {text.time}</span><select name="timeWindow" required><option value="morning">{text.times.morning}</option><option value="day">{text.times.day}</option><option value="evening">{text.times.evening}</option></select></label>
            {preferredDate && <label className="wide booking-staff-field"><span><UserRoundCheck size={16} /> {text.staff}</span>{staffLoading ? <small className="booking-availability-loading">{text.loadingStaff}</small> : staffFailed ? <small className="booking-no-staff" role="status"><AlertTriangle size={17} /> {locale === "nb" ? "Kunne ikke laste kalenderen" : "Could not load the calendar"} · <a href="mailto:support@vedoy.no">support@vedoy.no</a></small> : staffLoaded && availableStaff.length === 0 ? <small className="booking-no-staff"><AlertTriangle size={17} /> {text.noStaff}</small> : <><select name="staffMemberId"><option value="">{text.noPreference}</option>{availableStaff.map(member => <option value={member.id} key={member.id}>{member.name} · {member.role}</option>)}</select>{staffLoaded && <small className="booking-availability-count"><CheckCircle2 size={14} /> {availableStaff.length} {locale === "nb" ? availableStaff.length === 1 ? "ansatt er ledig denne dagen" : "ansatte er ledige denne dagen" : availableStaff.length === 1 ? "staff member is available this day" : "staff members are available this day"}</small>}</>}</label>}
            {service === "home" && <label className="wide"><span><MapPin size={16} /> {text.address}</span><input name="address" autoComplete="street-address" required minLength={5} maxLength={220} /></label>}
            {service === "public" && <label className="wide"><span><MapPin size={16} /> {text.place}</span><select name="meetingPlace" required><option value="library">{text.places.library}</option><option value="cafe">{text.places.cafe}</option><option value="decide_later">{text.places.decide_later}</option></select></label>}
            <label className="wide">{text.problem}<textarea name="problem" rows={5} required minLength={10} maxLength={1500} placeholder={text.problemHint} /><small>{text.safety}</small></label>
            <label className="booking-consent wide"><input name="requestContact" type="checkbox" required /><span>{text.consent}</span></label>
          </div>
          {error && <div className="booking-error" role="alert"><p>{error}</p><Link href="/contact">{text.direct} <ArrowRight size={15} /></Link></div>}
          <button className="booking-submit" type="submit" disabled={pending || !staffLoaded || availableStaff.length === 0}>{pending ? text.sending : text.submit}<ArrowRight size={18} /></button>
        </form>
      </section>
    </main>
  );
}
