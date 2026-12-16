export type Lesson = {
  title: string;
  time: string;
  intro: string;
  steps: string[];
  tip: string;
};

export type ReadyCourse = {
  slug: string;
  title: string;
  description: string;
  duration: string;
  lessons: Lesson[];
};

export const readyCourses: ReadyCourse[] = [
  {
    slug: "trygg-pc-start",
    title: "Kom trygt i gang med PC",
    description: "Et rolig grunnkurs i skrivebordet, filer, nettleseren og trygg bruk av PC.",
    duration: "35 min",
    lessons: [
      { title: "Bli kjent med skrivebordet", time: "7 min", intro: "Skrivebordet er startsiden på PC-en. Herfra åpner du programmer og finner det du nylig har brukt.", steps: ["Finn Start-knappen nederst på skjermen.", "Klikk én gang på Start og se listen over programmer.", "Trykk Windows-tasten på tastaturet for å åpne og lukke samme meny.", "Finn søkefeltet og skriv Kalkulator. Åpne programmet."], tip: "Ett klikk velger eller åpner som regel en knapp. Dobbeltklikk brukes mest på filer og mapper." },
      { title: "Mapper og filer uten stress", time: "9 min", intro: "En mappe er som en skuff. En fil er dokumentet, bildet eller videoen som ligger i skuffen.", steps: ["Åpne Filutforsker – mappeikonet nederst på skjermen.", "Velg Dokumenter i venstre meny.", "Høyreklikk på et tomt område, velg Ny og deretter Mappe.", "Gi mappen navnet Mine øvelser og trykk Enter."], tip: "Ikke slett filer du ikke kjenner igjen. Flytt bare dine egne dokumenter og bilder." },
      { title: "Bruk nettleseren trygt", time: "10 min", intro: "Nettleseren brukes til nettsider. Adressefeltet øverst viser hvor du er på nettet.", steps: ["Åpne Edge, Chrome eller en annen nettleser.", "Klikk i adressefeltet og skriv nrk.no.", "Kontroller at adressen faktisk slutter på nrk.no.", "Åpne en ny fane med plusstegnet, og lukk den med krysset."], tip: "Ikke installer noe fordi en tilfeldig nettside sier at PC-en har virus. Lukk siden og spør noen du stoler på." },
      { title: "Oppdater og avslutt riktig", time: "9 min", intro: "Oppdateringer retter feil og gjør PC-en sikrere. Riktig avslutning beskytter filer som er i bruk.", steps: ["Åpne Start og skriv Se etter oppdateringer.", "Åpne resultatet og trykk Se etter oppdateringer.", "Lagre åpne dokumenter.", "Åpne Start, velg av/på-symbolet og trykk Avslutt."], tip: "Start PC-en på nytt minst én gang i uken. Det løser overraskende mange små problemer." },
    ],
  },
  {
    slug: "iphone-grunnkurs",
    title: "iPhone – kom trygt i gang",
    description: "Et rolig kurs i hjemskjermen, Innstillinger, Wi‑Fi, bilder og sikker bruk av iPhone.",
    duration: "30 min",
    lessons: [
      { title: "Hjemskjermen og apper", time: "7 min", intro: "Hjemskjermen samler appene dine. I øvelsen kan du trykke trygt uten å endre noe på din ekte telefon.", steps: ["Sveip mellom sider ved å dra mot venstre eller høyre.", "Trykk én gang på en app for å åpne den.", "Gå tilbake til hjemskjermen med hjemknappen nederst.", "Finn Innstillinger-appen med tannhjulikonet."], tip: "Hvis du ikke finner en app, dra ned midt på hjemskjermen og søk etter navnet." },
      { title: "Koble til Wi‑Fi", time: "8 min", intro: "Wi‑Fi lar mobilen bruke et trådløst nettverk i stedet for mobildata.", steps: ["Åpne Innstillinger.", "Velg Wi‑Fi.", "Kontroller at bryteren er slått på.", "Velg et nettverk du kjenner, og skriv bare passordet når du stoler på nettverket."], tip: "Unngå å betale eller logge inn på viktige tjenester via åpne, ukjente nettverk." },
      { title: "Bilder og kamera", time: "8 min", intro: "Kamera tar bilder, mens Bilder-appen viser og organiserer det du har tatt.", steps: ["Åpne Kamera fra hjemskjermen.", "Trykk på den runde utløserknappen.", "Åpne Bilder og finn det nyeste bildet.", "Bruk delingsknappen bare når du har kontrollert mottakeren."], tip: "Slettede bilder ligger vanligvis i Nylig slettet en periode før de forsvinner helt." },
      { title: "Oppdater og sikre iPhone", time: "7 min", intro: "Oppdateringer og skjermlås er to av de viktigste sikkerhetstiltakene.", steps: ["Åpne Innstillinger og velg Generelt.", "Velg Programvareoppdatering.", "Installer oppdateringer når mobilen er ladet og koblet til Wi‑Fi.", "Bruk Face ID, Touch ID eller en kode andre ikke kjenner."], tip: "Apple ber aldri om skjermkoden din i en tilfeldig SMS eller e-post." },
    ],
  },
  {
    slug: "android-grunnkurs",
    title: "Android – kom trygt i gang",
    description: "Et praktisk kurs i apper, hurtiginnstillinger, Wi‑Fi, bilder og sikker bruk av Android.",
    duration: "30 min",
    lessons: [
      { title: "Hjemskjermen og appoversikten", time: "7 min", intro: "Android har en hjemskjerm og ofte en egen oversikt med alle installerte apper.", steps: ["Trykk på et appikon for å åpne appen.", "Sveip opp for å se alle apper.", "Bruk tilbakeknappen eller gesten for å gå ett trinn tilbake.", "Finn Innstillinger med tannhjulikonet."], tip: "Utseendet kan variere litt mellom Samsung, Google Pixel og andre Android-telefoner." },
      { title: "Hurtiginnstillinger og Wi‑Fi", time: "8 min", intro: "Ved å dra ned fra toppen får du rask tilgang til Wi‑Fi, lyd, lysstyrke og Bluetooth.", steps: ["Dra ned fra toppen av skjermen.", "Trykk på Wi‑Fi-ikonet for å slå Wi‑Fi av eller på.", "Hold inne Wi‑Fi-ikonet for å vise nettverk.", "Velg bare nettverk du kjenner og stoler på."], tip: "Flymodus slår av trådløse forbindelser. Det er nyttig på fly og kan også løse midlertidige nettverksproblemer." },
      { title: "Kamera og Google Foto", time: "8 min", intro: "Kamera tar bildet. Galleri eller Google Foto brukes til å se, organisere og dele det.", steps: ["Åpne Kamera og hold mobilen stødig.", "Trykk på den runde utløserknappen.", "Åpne Foto eller Galleri.", "Kontroller bildet og mottakeren før du deler."], tip: "Sjekk om sikkerhetskopiering er aktivert før du sletter bilder fra mobilen." },
      { title: "Oppdater og sikre Android", time: "7 min", intro: "System- og appoppdateringer beskytter mobilen og retter feil.", steps: ["Åpne Innstillinger og finn System eller Programvareoppdatering.", "Se etter en ny systemoppdatering.", "Åpne Play Butikk og oppdater appene dine.", "Bruk skjermlås og installer bare apper fra en kilde du stoler på."], tip: "Vær skeptisk hvis en nettside ber deg installere en app utenfor Play Butikk." },
    ],
  },
  {
    slug: "unngaa-nettsvindel",
    title: "Unngå svindel på nett",
    description: "Lær å stoppe opp, kontrollere avsenderen og sikre kontoene dine før du trykker.",
    duration: "22 min",
    lessons: [
      { title: "Se faresignalene", time: "6 min", intro: "Svindlere prøver ofte å skape hastverk eller frykt slik at du handler før du rekker å tenke.", steps: ["Se etter press som ‘betal nå’ eller ‘kontoen stenges’.", "Kontroller hele avsenderadressen, ikke bare navnet.", "Se etter uvanlig språk, rare lenker eller overraskende vedlegg.", "Stopp hvis meldingen ber om BankID, passord, PIN eller kortinformasjon."], tip: "En seriøs aktør ber deg ikke oppgi BankID-koder, passord eller PIN i e-post eller SMS." },
      { title: "Kontroller meldingen selv", time: "5 min", intro: "Ikke bruk lenken eller telefonnummeret i en mistenkelig melding. Finn riktig kontaktvei på egen hånd.", steps: ["Lukk meldingen uten å trykke på lenken.", "Åpne nettleseren og skriv bedriftens kjente adresse selv.", "Logg inn fra den offisielle siden eller appen.", "Ring et nummer du finner på bedriftens offisielle nettside hvis du fortsatt er usikker."], tip: "Det er helt greit å bruke tid. Ekte banker og offentlige tjenester tåler at du kontrollerer først." },
      { title: "Sikre kontoene", time: "6 min", intro: "Et unikt passord og totrinnsbekreftelse stopper mange angrep selv om et passord blir kjent.", steps: ["Bruk et forskjellig passord på e-post og viktige kontoer.", "Gjør passordet langt – gjerne en setning du husker.", "Slå på totrinnsbekreftelse i sikkerhetsinnstillingene.", "Godkjenn aldri en innlogging du ikke selv startet."], tip: "E-postkontoen er ekstra viktig fordi den ofte brukes til å tilbakestille andre passord." },
      { title: "Hvis du allerede har trykket", time: "5 min", intro: "Handle rolig og raskt. Det er mulig å begrense skaden, og du trenger ikke stå alene.", steps: ["Lukk nettsiden og ikke skriv inn mer informasjon.", "Kontakt banken straks hvis kort, BankID eller betaling er involvert.", "Bytt det aktuelle passordet fra en trygg enhet.", "Anmeld eller rapporter hendelsen, og be en du stoler på om hjelp."], tip: "Ikke skam deg. Svindel er laget for å lure mennesker, og rask varsling er det viktigste." },
    ],
  },
];

export function getReadyCourse(slug: string) {
  return readyCourses.find(course => course.slug === slug);
}
