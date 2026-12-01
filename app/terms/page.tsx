import Link from "next/link";
import { BusinessIdentity, LegalPage } from "@/components/LegalPage";

const mediation = "https://www.forbrukerradet.no/her-klager-du/";
const mediationEnglish = "https://www.forbrukerradet.no/how-to-complain";
const withdrawal = "https://www.forbrukerradet.no/forside/angrer-du-pa-et-kjop/";

export default function Terms() {
  return <LegalPage
    nb={{
      title: "Vilkår for Vedøy Assist",
      body: <>
        <p>Sist oppdatert 1. desember 2026.</p>
        <h2>Hvem leverer tjenesten?</h2>
        <BusinessIdentity locale="nb" />
        <h2>Vedi gir KI-veiledning</h2>
        <p>Vedi lager svar med kunstig intelligens. Svarene kan inneholde feil. Kontroller viktige råd før du følger dem, særlig når de gjelder penger, kontotilgang eller filer. Du kan be om <Link href="/booking">hjelp fra en person</Link> hvis du trenger det.</p>
        <p>Bruk tjenesten til lovlig teknologihjelp. Hold passord, engangskoder og betalingsinformasjon for deg selv, og del bare skjermbilder du har rett til å dele.</p>
        <h2>Personlig hjelp, pris og betaling</h2>
        <p>Det er gratis å sende en forespørsel. Valgt dato og et svar på et tidsforslag viser når det passer for deg. Før du eventuelt takker ja til en avtale, får du skriftlig informasjon om hva hjelpen omfatter, tidspunkt, totalpris inkludert eventuelle avgifter og tillegg, betaling og vilkår for avbestilling. En avtale inngås når du uttrykkelig har takket ja til tilbudet. Skjemaet tar ingen betaling.</p>
        <h2>Angrerett, avbestilling og klager</h2>
        <p>Ved fjernsalg av tjenester har forbrukere som hovedregel 14 dagers angrerett fra avtalen er inngått, forutsatt at påkrevd informasjon er gitt. Der angrerett gjelder, får du informasjon og standard angreskjema før du inngår avtalen. Eventuell oppstart før fristen håndteres etter reglene i angrerettloven. <a href={withdrawal}>Les om angrerett hos Forbrukerrådet.</a></p>
        <p>Kontakt oss hvis du vil endre eller avbestille en avtale, bruke angreretten eller klage. Dersom vi ikke blir enige, kan du be Forbrukertilsynet om mekling der saken hører inn under deres område. <a href={mediation}>Se hvordan du går fram hos Forbrukerrådet.</a> Vilkårene begrenser ikke rettigheter du har etter ufravikelig lov.</p>
        <h2>Spørsmål og abonnement for Vedi</h2>
        <p><Link href="/credits">Spørsmålssiden</Link> viser tilgjengelige pakker og abonnement. Når betaling er tilgjengelig, viser betalingssiden beløpet og eventuelle periodiske betalinger før du betaler. Kontakt oss med kvitteringsreferansen hvis du vil avslutte et abonnement, angre eller har spørsmål om en betaling. Rettighetene dine etter loven gjelder også for digitale tjenester.</p>
        <p><Link href="/privacy">Les hvordan vi behandler personopplysninger.</Link></p>
      </>,
    }}
    en={{
      title: "Vedøy Assist terms",
      body: <>
        <p>Last updated 1 December 2026.</p>
        <h2>Who provides the service?</h2>
        <BusinessIdentity locale="en" />
        <h2>Vedi provides AI guidance</h2>
        <p>Vedi generates answers using artificial intelligence. Answers can contain mistakes. Check important advice before following it, especially when money, account access or files are involved. You can <Link href="/booking">ask a person for help</Link>.</p>
        <p>Use the service for lawful technology support. Keep passwords, one-time codes and payment information private, and share only screenshots you have the right to share.</p>
        <h2>Personal support, price and payment</h2>
        <p>Sending a request is free. The date you choose and your reply to a proposed time tell us when you are available. Before you decide whether to accept an offer, we send you the scope, time, total price including applicable taxes and fees, payment details and cancellation terms in writing. An agreement is formed when you expressly accept the offer. The request form takes no payment.</p>
        <h2>Withdrawal, cancellation and complaints</h2>
        <p>For distance contracts for services, consumers generally have 14 days from making the agreement to withdraw, provided they have received the required information. Where the right applies, we provide the withdrawal information and standard form before you agree. Any early start is handled under the Norwegian Right of Withdrawal Act. <a href={withdrawal}>Read the Norwegian Consumer Council’s guidance (in Norwegian).</a></p>
        <p>Contact us to reschedule, cancel, withdraw or make a complaint. If we cannot agree, you can ask the Norwegian Consumer Authority to mediate where it handles that type of dispute. <a href={mediationEnglish}>See the Norwegian Consumer Council’s complaint guidance.</a> Your mandatory legal rights continue to apply.</p>
        <h2>Vedi questions and subscriptions</h2>
        <p>The <Link href="/credits">questions page</Link> shows the available packs and subscriptions. When payments are available, checkout shows the amount and any recurring charges before you pay. Contact us with your receipt reference to end a subscription, withdraw or ask about a payment. Your statutory rights also apply to digital services.</p>
        <p><Link href="/privacy">Read how we handle personal data.</Link></p>
      </>,
    }}
  />;
}
