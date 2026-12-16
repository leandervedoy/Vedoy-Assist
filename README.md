# Vedøy Assist

## Gigahost

Oppsettet for en eksisterende Gigahost-server ligger i [deploy/gigahost/README.md](deploy/gigahost/README.md). `Dockerfile` og `compose.gigahost.yaml` bygger og kjører Next.js som en selvstendig server. Flytt DNS først når appen og HTTPS er testet på serveren.

En komplett fullstack-start for trygg teknologihjelp på norsk og engelsk. Appen bruker Next.js, TypeScript, Tailwind CSS og OpenAI Responses API.

## Det viktigste først

En web-app har to hoveddeler:

- **Frontend** er det folk ser og bruker: chatten, knappene, designet, mikrofonen og bildeopplasting.
- **Backend** er den skjulte serverdelen. Den validerer meldingen, beskytter API-nøkkelen, begrenser misbruk og snakker med OpenAI.

Nøkkelen ligger aldri i nettleseren. Chatten sender meldingen til `/api/chat`; serveren sender den videre til OpenAI og strømmer svaret tilbake ord for ord.

## Kom i gang på Windows

1. Installer Node.js 20 eller nyere.
2. Åpne PowerShell i denne mappen.
3. Installer pakkene:

   ```powershell
   npm.cmd install
   ```

4. Kopier `.env.example` til `.env.local`.
5. Legg inn din OpenAI API-nøkkel i `.env.local`. Del aldri nøkkelen i chat, skjermbilder eller Git.
6. Start appen:

   ```powershell
   npm.cmd run dev
   ```

7. Åpne `http://localhost:3000`.

Uten API-nøkkel kan du fremdeles se og teste designet, men AI-chatten svarer at tjenesten ikke er konfigurert.

## Hvor finner jeg hva?

- `app/page.tsx`: forsiden.
- `components/AssistApp.tsx`: chat, tale, høytlesing, bilder og lokale samtaler.
- `app/api/chat/route.ts`: sikker serverrute og strømming fra OpenAI.
- `lib/chat.ts`: validering, sikkerhetsinstruks og enkel rate limiting.
- `app/globals.css`: design, farger og responsiv layout.
- `app/privacy`, `app/terms`, `app/contact`, `app/booking`: støttesider.
- `public`: Vedøy-logoer og bilder.
- `tests`: automatiske tester.
- `app/booking/admin`: intern bestillingsoversikt beskyttet med admin-kode.

## Viktige funksjonsgrenser

- Historikk lagres bare i den aktuelle nettleseren med `localStorage`. Den synkroniseres ikke mellom enheter.
- Rate limiting er minnebasert og passer én server. I produksjon med flere servere bør du bruke Redis, Upstash eller tilsvarende.
- Bestillinger lagres i PostgreSQL når `DATABASE_URL` er konfigurert. Kjør `sql/003_human_help_bookings.sql` i Supabase SQL Editor før lansering. Med Resend-variablene i `.env.example` får Vedøy også e-postvarsel.
- Spørsmålssystemet krever `sql/002_vedi_billing.sql`. Kjør også `sql/008_question_offer.sql` for det transparente, tilfeldige tilbudet på 10 spørsmål for 5 kr. Tilbudsvalget lagres én gang per bruker per dag og kan ikke rulles på nytt ved å oppdatere siden.
- Tale-til-tekst bruker nettleserens innebygde støtte og virker derfor ikke likt i alle nettlesere.
- Opplastede bilder sendes sammen med siste spørsmål for bildeanalyse. Maksgrensen i brukergrensesnittet er 4 MB.
- Admin er gjort klar arkitekturmessig gjennom separate serverruter og valideringslag, men innlogging og database er ikke aktivert uten en valgt leverandør.

## Test og produksjonsbygg

```powershell
npm.cmd test
npm.cmd run build
npm.cmd start
```

Health check finnes på `/api/health`.

## Før offentlig lansering

Fyll inn korrekt telefonnummer, foretaksinformasjon, priser, databehandleroversikt og endelige vilkår. Velg database, ekstern rate limiter og bookingsystem. Konfigurer hemmeligheter hos hosten, aldri i kildekoden. Gjennomfør også en personvern- og sikkerhetsgjennomgang.

## Endre designet

Fargene ligger øverst i `app/globals.css` og i `tailwind.config.ts`. De faktiske Vedøy-logoene ligger i `public/vedoy-logo-dark.png` og `public/vedoy-logo-light.png`. Behold begge for lys og mørk visning.

## OpenAI-modell

Standardmodellen leses fra `OPENAI_MODEL`. Prosjektet bruker `gpt-5.6-sol` som nåværende kvalitetsstandard, men du kan bytte modell uten å endre kode. Test alltid svar, kostnad og ventetid før lansering.

## Vedøy Academy og SQL

Kursoppsett støtter synlighet for **Alle**, **Privat** og **Grupper**. Den utvidbare PostgreSQL-modellen ligger i `sql/001_vedoy_academy.sql`; se [SQL_SETUP.md](SQL_SETUP.md) for Supabase/Vercel-oppsett. `DATABASE_URL` og `ADMIN_API_TOKEN` må være server-hemmeligheter i Vercel.

## Bestilling av menneskelig hjelp

Kjør `sql/003_human_help_bookings.sql` i Supabase SQL Editor. Legg deretter `DATABASE_URL` og en lang tilfeldig `ADMIN_API_TOKEN` i Vercel. Adminoversikten finnes på `/booking/admin`. E-postvarsel er valgfritt og krever `RESEND_API_KEY`, `BOOKING_FROM_EMAIL` og `BOOKING_NOTIFY_EMAIL`.
