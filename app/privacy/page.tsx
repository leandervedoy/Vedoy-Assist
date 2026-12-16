import Link from "next/link";
import { BusinessIdentity, LegalPage } from "@/components/LegalPage";

const openAiData = "https://developers.openai.com/api/docs/guides/your-data";
const complaint = "https://www.datatilsynet.no/om-datatilsynet/kontakt-oss/klage-til-datatilsynet/";

export default function Privacy() {
  return <LegalPage
    nb={{
      title: "Personvern i Vedøy Assist",
      body: <>
        <p>Sist oppdatert 1. desember 2026.</p>
        <p>VEDØY er behandlingsansvarlig for Vedøy Assist. Bruk e-postadressen under for spørsmål om personvern eller for å bruke rettighetene dine.</p>
        <BusinessIdentity locale="nb" />
        <h2>Vedi, chat og skjermbilder</h2>
        <p>Når du sender en melding, mottar Assist meldingen, tidligere meldinger som følger forespørselen, og eventuelt skjermbildet du har valgt å legge ved. Assist videresender dette til OpenAI for å gi deg et KI-svar. Vi behandler innholdet for å levere chatten du ber om (GDPR artikkel 6 nr. 1 bokstav b). Konto er valgfritt for vanlig chat. Utelat passord, BankID-koder, kortopplysninger, fødselsnummer og sensitive opplysninger om deg eller andre. Sladd identifiserende opplysninger før du legger ved et bilde.</p>
        <p>Tekstsamtalen lagres i den aktuelle nettleseren, uten synkronisering til Assist-databasen. Du kan slette den med «Start ny samtale» eller ved å slette nettsteddata. Et vedlagt bilde følger bare forespørselen, og Assist lagrer ikke bildet i den lokale samtalehistorikken. Diktering og opplesing bruker funksjoner fra nettleseren eller operativsystemet ditt, som kan ha egne personvernvilkår.</p>
        <p>Assist ber OpenAI om å la være å lagre svaret fra API-et (<code>store: false</code>). OpenAI bruker som standard ikke API-innhold til modelltrening. OpenAI opplyser at misbrukslogger som standard kan oppbevares i opptil 30 dager, med unntak blant annet ved rettslige krav, sikkerhetsbehov eller særskilt kontroll av bilder. <a href={openAiData}>Les om OpenAIs databehandling.</a></p>
        <h2>Personlig hjelp og e-post</h2>
        <p>Vi bruker navn, e-post, telefonnummer, ønsket tid, hjelpeform og problembeskrivelse for å vurdere forespørselen og svare deg. Ved hjemmebesøk ber vi om adresse og ved fysisk møte om ønsket møtested. Vi trenger feltene som er merket som påkrevd for å kunne håndtere en forespørsel i skjemaet. Du kan også <Link href="/contact">kontakte oss direkte</Link>. Grunnlaget er tiltak du ber om før en eventuell avtale, og oppfyllelse av en inngått avtale (bokstav b). Ved andre henvendelser er grunnlaget vår berettigede interesse i å besvare henvendelsen (bokstav f).</p>
        <h2>Konto, kurs, bruk og betaling</h2>
        <p>Ved innlogging behandler vi e-postadresse, konto-ID, profilopplysninger du oppgir og opplysninger om innloggingsøkten. For kurs med konto kan vi også behandle tilgang, kurstildeling, fremdrift og resultater der funksjonen brukes. Vi bruker et nettleser-ID og tilhørende bruksteller for å vise gjenværende spørsmål og saldo. Ved kjøp behandler vi betalings- og abonnementsstatus og transaksjonsreferanser. Stripe håndterer betalingsopplysningene ved betaling. Dette skjer for å levere funksjonene du bruker (bokstav b). Lovpålagte regnskapsopplysninger oppbevares etter bokstav c.</p>
        <p>Tekniske opplysninger som IP-adresse, tidspunkt og forespørselsdata kan brukes til å drifte tjenesten, feilsøke og begrense misbruk. Grunnlaget er vår berettigede interesse i stabil og sikker drift (bokstav f). Nettleseren kan lagre funksjonsdata til innlogging, ønskede visningsvalg, samtale, spørsmålsstatus og lokal hurtigbuffer. Du kan fjerne disse i nettleserinnstillingene. Det kan logge deg ut og gjøre at saldo knyttet til nettleseren ikke vises.</p>
        <h2>Mottakere og overføringer</h2>
        <p>Leverandører kan motta opplysninger for sine funksjoner. Vercel håndterer hosting. Supabase brukes til innlogging og database, og Neon kan brukes ved gjenoppretting av databasen. OpenAI håndterer innhold som sendes til Vedi. Resend brukes til e-post om timeforespørsler der det er satt opp, og Stripe brukes til betaling der betaling er aktivert. Tilgang hos Vedøy er knyttet til drift og oppfølging av den aktuelle saken.</p>
        <p>Noen leverandører kan behandle opplysninger utenfor EØS. Slike overføringer krever et gyldig grunnlag, for eksempel en beslutning om tilstrekkelig beskyttelsesnivå eller EUs standard personvernbestemmelser med nødvendige tilleggstiltak. Kontakt oss for opplysninger om grunnlaget og eventuelle garantier for en konkret overføring.</p>
        <h2>Hvor lenge opplysningene oppbevares</h2>
        <p>Tekstsamtalen blir liggende i nettleseren til du bruker «Start ny samtale» eller sletter nettsteddata. Skjermbilder og filnavn tas ikke med i lagret samtalehistorikk. Daglige spørsmåltellere og beslutninger om daglige tilbud slettes fra databasen når de er eldre enn 31 dager, når sletterutinen er aktivert i databasen. Vi oppbevarer aktive kontoer og saldo så lenge de trengs for tjenesten. Bestillinger, e-post, betaling og regnskapsdata vurderes ut fra saken, eventuelle krav og lovpålagt dokumentasjon. Kontakt oss hvis du vil vite lagringstiden for en bestemt opplysning eller be om sletting. Tekniske logger oppbevares så lenge de trengs for sikker drift. Oppbevaring hos OpenAI er forklart ovenfor.</p>
        <h2>Dine rettigheter</h2>
        <p>Du kan be om innsyn, retting, sletting og begrensning, og i relevante tilfeller be om dataportabilitet. Du kan protestere mot behandling som bygger på en berettiget interesse. Bruk e-postadressen øverst og unngå sensitive opplysninger i meldingen. Du kan også <a href={complaint}>klage til Datatilsynet</a>.</p>
      </>,
    }}
    en={{
      title: "Privacy at Vedøy Assist",
      body: <>
        <p>Last updated 1 December 2026.</p>
        <p>VEDØY is the controller for Vedøy Assist. Use the email address below to ask about privacy or exercise your rights.</p>
        <BusinessIdentity locale="en" />
        <h2>Vedi, chat and screenshots</h2>
        <p>When you send a message, Assist receives your message, earlier messages included with the request, and any screenshot you choose to attach. Assist sends these to OpenAI to generate an AI answer. We process this content to provide the chat you request (GDPR Article 6(1)(b)). An account is optional for ordinary chat. Leave out passwords, BankID codes, card details, national IDs and sensitive information about yourself or others. Redact identifying details in screenshots before sharing them.</p>
        <p>Chat text is stored in this browser without syncing to the Assist database. To delete it, choose “Start a new conversation” or clear site data. An attached image goes with the request and Assist does not save it in local chat history. Dictation and read-aloud use browser or operating system features that may have their own privacy terms.</p>
        <p>Assist requests that OpenAI does not store the API response (<code>store: false</code>). OpenAI does not use API content to train models by default. OpenAI says that standard abuse monitoring logs may be retained for up to 30 days, with exceptions including legal requirements, safety needs or specific image reviews. <a href={openAiData}>Read about OpenAI’s data controls.</a></p>
        <h2>Personal support and email</h2>
        <p>We use your name, email, phone number, preferred time, support option and problem description to assess your request and get back to you. We ask for an address for home visits or a preferred meeting place for support in person. Fields marked as required let us handle requests through the form. You can also <Link href="/contact">contact us directly</Link>. The basis is taking steps you request before an agreement and performing an agreed service (point (b)). For other enquiries, we rely on our legitimate interest in replying (point (f)).</p>
        <h2>Accounts, courses, usage and payment</h2>
        <p>When you sign in, we process your email address, account ID, profile details you provide and session information. If you use courses through an account, we may process course access, assignments, progress and results where these features are used. We use a browser ID and usage counter to show your remaining questions and balance. When you buy something, we process payment and subscription status and transaction references. Stripe handles payment details at checkout. These uses support the features you request (point (b)). We keep required accounting records to meet legal obligations (point (c)).</p>
        <p>We may use technical data such as IP addresses, timestamps and request information for operation, troubleshooting and abuse prevention. Our basis is a legitimate interest in reliable and secure operation (point (f)). The browser may store functional data for sign-in, chosen display preferences, chat, question balance and caching. You can clear these in browser settings. This can sign you out or prevent a browser-linked balance from appearing.</p>
        <h2>Recipients and transfers</h2>
        <p>Providers may receive information to run their services. Vercel provides hosting. Supabase is used for sign-in and database services, and Neon may be used to recover the database. OpenAI processes content sent to Vedi. Resend handles booking email where configured, and Stripe handles payments where enabled. Access at Vedøy relates to running the service or following up on the relevant request.</p>
        <p>Some providers may process information outside the EEA. Such transfers require a valid mechanism, such as an adequacy decision or EU standard contractual clauses with any necessary supplementary measures. Contact us for the basis and safeguards for a specific transfer.</p>
        <h2>How long we keep information</h2>
        <p>Chat text stays in your browser until you choose “Start a new conversation” or clear site data. Screenshots and filenames are excluded from saved chat history. Daily question counters and daily offer decisions are deleted from the database once they are older than 31 days, once the database cleanup is enabled. We keep active accounts and balances while needed to provide the service. We review bookings, email, payment and accounting data according to the case, possible claims and legal recordkeeping duties. Contact us for the retention period of particular data or to request deletion. Technical logs are kept as long as needed for secure operation. OpenAI retention is explained above.</p>
        <h2>Your rights</h2>
        <p>You can request access, correction, deletion and restriction, and data portability where applicable. You can object to processing based on legitimate interests. Use the email address above and please keep sensitive information out of your message. You can also <a href={complaint}>complain to the Norwegian Data Protection Authority</a>.</p>
      </>,
    }}
  />;
}
