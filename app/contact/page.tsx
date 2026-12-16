import Link from "next/link";
import { BusinessIdentity, LegalPage } from "@/components/LegalPage";
import { assistBusiness } from "@/lib/assistBusiness";

export default function Contact() {
  return <LegalPage
    nb={{
      title: "Kontakt Vedøy Assist",
      body: <>
        <p>Vi hjelper med PC, mobil, TV, Wi-Fi og digital sikkerhet. Vedøy Assist drives av {assistBusiness.name} i Haugesund. {assistBusiness.contactName} er innehaver og daglig leder.</p>
        <BusinessIdentity locale="nb" />
        <p><Link className="course-primary" href="/booking">Få hjelp av en person</Link></p>
        <h2>Før du tar kontakt</h2>
        <p>Beskriv enheten du bruker, hva du prøvde å gjøre og eventuell feilmelding. Hold passord, BankID-koder og betalingsinformasjon for deg selv.</p>
      </>,
    }}
    en={{
      title: "Contact Vedøy Assist",
      body: <>
        <p>We help with computers, phones, TV, Wi-Fi and online safety. {assistBusiness.name} in Haugesund operates Vedøy Assist. {assistBusiness.contactName} is the owner and managing director.</p>
        <BusinessIdentity locale="en" />
        <p><Link className="course-primary" href="/booking">Get help from a person</Link></p>
        <h2>Before you contact us</h2>
        <p>Tell us what device you use, what you tried and any error message you saw. Keep passwords, BankID codes and payment information private.</p>
      </>,
    }}
  />;
}
