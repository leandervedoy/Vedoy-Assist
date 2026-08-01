# Vedøy Academy SQL-oppsett

Bruk **Supabase PostgreSQL** som database. Det gir deg én tjeneste for SQL, innlogging, tilgangsstyring og filopplasting når Academy vokser.

1. Opprett et prosjekt på [Supabase](https://database.new).
2. Velg en EU-region dersom kursdata gjelder norske bedrifter.
3. Åpne **SQL Editor** og kjør SQL-filene i nummerrekkefølge. `001` oppretter Academy, `002` oppretter Vedi-poeng og `003` oppretter bestillinger for menneskelig hjelp.
4. Åpne **Connect** i Supabase og kopier **Transaction pooler**-tilkoblingen. Den er laget for serverless-funksjoner som Vercel.
5. I Vercel: Project → Settings → Environment Variables, legg inn:

```text
DATABASE_URL=<Supabase transaction-pooler connection string>
ADMIN_API_TOKEN=<lang tilfeldig hemmelig verdi>
```

Velg Production, Preview og Development, og redeploy deretter.

`DATABASE_URL` og `ADMIN_API_TOKEN` skal aldri ligge i GitHub eller i nettleserkode.

## Hva skjemaet støtter

- Organisasjoner, administratorer, ledere og ansatte
- Grupper som «Haugesund-kontoret» eller «Butikkledere»
- Kurssynlighet: Alle, Privat eller valgte grupper
- Tildeling, frister, leksjonsprogresjon, score og bestått/ikke bestått
- Senere kobling til Supabase Auth og Storage
- Bestillinger via nett, telefon, hjemmebesøk og offentlig møtested

Den nåværende Kursoppsett-siden lagrer utkast lokalt mens du jobber. Når sikker innlogging er koblet på, skal publiseringsknappen sende samme kursmodell til SQL via serverruter i stedet.
