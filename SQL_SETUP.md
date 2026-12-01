# Vedøy Academy SQL-oppsett

Bruk **Supabase PostgreSQL** som database. Det gir deg én tjeneste for SQL, innlogging, tilgangsstyring og filopplasting når Academy vokser.

1. Opprett et prosjekt på [Supabase](https://database.new).
2. Velg en EU-region dersom kursdata gjelder norske bedrifter.
3. Åpne **SQL Editor** og kjør SQL-filene i nummerrekkefølge. `001` oppretter Academy, `002` oppretter Vedi-poeng og `003` oppretter bestillinger for menneskelig hjelp.
4. Åpne **Connect** i Supabase og kopier **Transaction pooler**-tilkoblingen. Den er laget for serverless-funksjoner som Vercel.
5. I Vercel: Project → Settings → Environment Variables, legg inn:

```text
SUPABASE_DATABASE_URL=<Supabase transaction-pooler connection string>
ADMIN_API_TOKEN=<lang tilfeldig hemmelig verdi>
```

Velg Production, Preview og Development, og redeploy deretter.

Tilkoblingsstrenger og `ADMIN_API_TOKEN` skal aldri ligge i GitHub eller i nettleserkode. Eksisterende miljøer kan fortsatt bruke `DATABASE_URL`.

## Neon som reserve

Hold Supabase som eneste skrivbare database i appen under normal drift. Bruk en separat Neon-database til gjenoppretting, og verifiser der i et isolert miljø først. Supabase Auth fortsetter å bruke sitt eksisterende prosjekt.

1. Ta en logisk sikkerhetskopi fra Supabase med en direkte tilkobling eller en sesjonspool, og håndter kopien som persondata. Bruk [Supabase sin veiledning for logisk sikkerhetskopi](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore) og [Neon sin veiledning for import](https://neon.com/docs/import/import-from-postgres).
2. Gjenopprett appens PostgreSQL-skjema og data til en ny Neon-gren. Tilpass Supabase-spesifikke roller, policyer og Auth-avhengigheter før du regner kopien som brukbar. `vedoy_profiles` og `vedoy_blog_posts` refererer til `auth.users`. Neon erstatter ikke den aktive Auth-tjenesten.
3. Sammenlign data og test booking, blogg, kurs og Vedi-saldo på et isolert miljø. Når gjenopprettingen er bekreftet og skriving til primærdatabasen er stanset, kan miljøet startes med `DATABASE_PROVIDER=neon` og `NEON_BACKUP_DATABASE_URL` for den verifiserte grenen.
4. Før bytte tilbake må endringer skrevet til Neon overføres og kontrolleres. Start deretter miljøet med `DATABASE_PROVIDER=supabase`.

Miljøvariablene velger database ved oppstart. Sikkerhetskopiering og gjenoppretting må konfigureres og prøves separat.

## Hva skjemaet støtter

- Organisasjoner, administratorer, ledere og ansatte
- Grupper som «Haugesund-kontoret» eller «Butikkledere»
- Kurssynlighet: Alle, Privat eller valgte grupper
- Tildeling, frister, leksjonsprogresjon, score og bestått/ikke bestått
- Senere kobling til Supabase Auth og Storage
- Bestillinger via nett, telefon, hjemmebesøk og offentlig møtested

Den nåværende Kursoppsett-siden lagrer utkast lokalt mens du jobber. Når sikker innlogging er koblet på, skal publiseringsknappen sende samme kursmodell til SQL via serverruter i stedet.
