# Personvern: driftskontroll (1. desember 2026)

Dette er en arbeidsliste for Vedøy Assist, ikke en bekreftelse på at leverandøravtaler er inngått. Koden velger Supabase som hoveddatabase og Neon bare når `DATABASE_PROVIDER=neon`; faktisk databasedestinasjon må bekreftes i miljøoppsettet uten å kopiere hemmeligheter hit.

| Leverandør | Bruk i koden | Publisert avtale | Må bekreftes i kontoen før persondata behandles |
| --- | --- | --- | --- |
| Vercel | Hosting og serverruter | [DPA](https://vercel.com/legal/dpa) | Abonnement og om DPA gjelder kontoen; valgt region, logger og underleverandører. Publisert DPA angir Pro/Enterprise. |
| Gigahost | Planlagt hosting på eksisterende server i Sandefjord | [DPA-veiledning](https://docs.gigahost.no/account/dpa) | Flux-kontoen til Vedøy viser digitalt signert avtale fra 8. oktober 2026. Kontroller serverbackup, tilgang og loggoppbevaring før trafikken flyttes. |
| Supabase | Innlogging og hoveddatabase | [DPA](https://supabase.com/legal/customer-resources/data-processing-addendum) | Prosjekt, region og hvilke data som faktisk lagres; at vilkårene er akseptert. |
| OpenAI | Vedi-svar og eventuelle skjermbilder | [DPA](https://openai.com/policies/data-processing-addendum/) | Kontoens avtale, datakontroller og underleverandører. `store: false` er satt i koden, men fjerner ikke nødvendigvis misbrukslogger. |
| Resend | Bestillingsvarsler når konfigurert | [DPA](https://resend.com/legal/dpa) | Om tjenesten er aktiv, avtalestatus, e-postoppbevaring og underleverandører. |
| Stripe | Betaling når konfigurert | [DPA](https://stripe.com/legal/dpa) | Om betaling er aktiv, behandlingsroller, kontoinnstillinger og oppbevaringsplikt. |
| Neon | Database ved eksplisitt reservevalg | [DPA](https://neon.com/pdf/DPA.pdf) | At en eventuell avtale er signert (PDF-en angir ikrafttredelse ved siste signatur), region og om reell reservekopi finnes. |

## Overføringer

Leverandørenes publiserte vilkår nevner standard personvernbestemmelser (SCC) eller andre mekanismer, men dette fastslår ikke hvilken mekanisme som gjelder for Vedøys konkrete konto og dataflyt. Dokumenter for hver aktiv leverandør: avtalepart, behandlingssted, underleverandører, eventuelle overføringer utenfor EØS, valgt SCC-modul eller gyldig adekvansbeslutning, og vurdering av tilleggstiltak der nødvendig. Ikke anta at en amerikansk mottaker er omfattet av EU–US Data Privacy Framework uten å kontrollere sertifiseringen og omfanget.

## Sletterutiner

1. Kjør `sql/009_privacy_retention.sql` i **hoveddatabasen** etter de to Vedi-tabellskriptene. Den planlegger daglig sletting av daglige tellere og tilbudsbeslutninger eldre enn 31 dager. Kontroller `cron.job` og `cron.job_run_details` etter første kjøring. Skriptet er ikke kjørt bare fordi det finnes i Git.
2. Lokal tekstchat slettes med «Start ny samtale» eller nettleserens sletting av nettsteddata. Koden fjerner nå bilde og filnavn fra historikk som lagres i nettleseren. Et bilde sendes likevel til OpenAI for den aktuelle forespørselen.
3. Ved innsyn eller sletting: registrer henvendelsen, bekreft identitet på en rimelig måte, søk etter relevante kontoer, bestillinger, e-post, betalingsreferanser og eventuelle reservekopier, vurder lovpålagt oppbevaring og aktive krav, utfør sletting/retting hos hver relevant mottaker og svar innen gjeldende frist. Ikke slett betalingsbevis eller aktive saldoer automatisk.
4. Gjennomgå lukkede/avbrutte bestillinger og e-post månedlig. Fastsett dokumenterte oppbevaringsfrister for disse, kontoer, betaling, logger og backup før automatisk sletting innføres. Avklar også backupens levetid og gjenoppretting slik at slettede opplysninger ikke varig gjeninnføres.

Datatilsynet krever rutiner for sletting når formålet er oppnådd og tydelig informasjon om lagringstid. Se [sletting](https://www.datatilsynet.no/rettigheter-og-plikter/virksomhetenes-plikter/retting-og-sletting/) og [åpenhet](https://www.datatilsynet.no/rettigheter-og-plikter/virksomhetenes-plikter/informasjon-og-apenhet/).
