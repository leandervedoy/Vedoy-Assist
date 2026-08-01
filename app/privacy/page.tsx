import { LegalPage } from "@/components/LegalPage";

export default function Privacy() {
  return <LegalPage title="Personvernerklæring for Vedøy Assist og Vedi">
    <p>Sist oppdatert 1. august 2026.</p>

    <h2>Hvem gjelder dette for?</h2>
    <p>Dette gjelder når du bruker Vedøy Assist, inkludert KI-assistenten Vedi, kurs og kontaktsidene. Vedøy er behandlingsansvarlig for opplysninger som behandles i tjenesten. For spørsmål om personvern kan du kontakte <a href="mailto:support@vedoy.no">support@vedoy.no</a>.</p>

    <h2>Hva vi behandler</h2>
    <p>Når du skriver til Vedi, sender vi teksten og eventuelle skjermbilder du velger å legge ved, til serveren vår og OpenAI API for å gi et svar. Vedi trenger ikke konto, navn eller telefonnummer for vanlig teknologihjelp.</p>
    <p>Vi bruker også nødvendige tekniske opplysninger for å drifte og beskytte tjenesten, blant annet en begrenset forespørselsgrense for å motvirke misbruk. Dersom Academy/innlogging tas i bruk senere, vil kontoopplysninger, gruppetilhørighet, kurstildelinger og kursfremdrift behandles for å levere kursfunksjonene.</p>

    <h2>Bestilling av menneskelig hjelp</h2>
    <p>Når du bestiller personlig hjelp, behandler vi navn, e-post, telefonnummer, ønsket dato og tidspunkt, valgt hjelpeform, problembeskrivelse og eventuell adresse eller ønsket møtested. Opplysningene brukes til å vurdere og gjennomføre forespørselen, kontakte deg og dokumentere avtalen. Ikke skriv passord, koder, betalingsinformasjon eller andre sensitive opplysninger i bestillingen.</p>

    <h2>Lagring i nettleseren</h2>
    <p>Samtalehistorikk, språkvalg, mørk modus og stor tekst lagres lokalt i nettleseren din. Samtalehistorikken blir ikke lagt i Vedøys database av dagens chatløsning. Du kan slette den ved å starte en ny samtale eller slette nettsteddata for vedoyassist.no i nettleseren.</p>

    <h2>OpenAI og KI-svar</h2>
    <p>Vedi bruker OpenAI API med innstillingen <code>store: false</code>. API-innhold brukes ikke til å trene OpenAI-modeller med mindre API-kontoen uttrykkelig velger å dele data. OpenAI kan likevel beholde begrensede misbruks- og sikkerhetslogger i opptil 30 dager, eller lenger dersom loven krever det.</p>
    <p>Ikke send passord, PIN-koder, BankID-koder, gjenopprettingskoder, kortinformasjon, fødselsnummer eller andre hemmeligheter. Vedi vil aldri be om dette.</p>

    <h2>Bilder, tale og opplesing</h2>
    <p>Et skjermbilde sendes bare når du selv velger det. Talegjenkjenning og opplesing bruker funksjoner i nettleseren eller operativsystemet ditt; Vedøy lagrer ikke lydopptak fra disse funksjonene i appen.</p>

    <h2>Deling og lagringstid</h2>
    <p>Vi deler bare opplysninger med leverandører som er nødvendige for å tilby tjenesten, for eksempel hosting, OpenAI og, når Academy aktiveres, database- og autentiseringsleverandør. Opplysninger lagres ikke lenger enn nødvendig for formålet, sikkerhet og lovpålagte krav.</p>

    <h2>Dine rettigheter</h2>
    <p>Du kan be om innsyn, retting, sletting, begrensning eller protestere mot behandling der regelverket gir deg rett til det. Du kan også klage til Datatilsynet. Kontakt oss på e-post, og ikke legg sensitive opplysninger i selve henvendelsen.</p>

    <h2>Endringer</h2>
    <p>Vi oppdaterer denne erklæringen når tjenesten eller behandlingen endres. Ved en vesentlig endring oppdaterer vi datoen øverst på siden.</p>
  </LegalPage>;
}
