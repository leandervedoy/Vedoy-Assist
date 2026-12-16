# Vedøy Assist på eksisterende Gigahost-server

Dette oppsettet er laget for serveren `185.181.61.186`. Appen kjører som en Node.js-container på `127.0.0.1:3130`; eksisterende nettsteder på serveren skal ikke endres. `Caddyfile` er et eksempel på en egen virtuell vert, ikke en erstatning for serverens nåværende proxykonfigurasjon.

## Før utrulling

1. Få verifisert SSH-tilgang og kontroller hva som allerede bruker port 80, 443 og 3130. Ta kopi av eksisterende proxykonfigurasjon og noter en fungerende tilbakeføring.
2. Installer Docker Engine og Compose fra offisiell kilde dersom de ikke finnes. Kontroller ledig diskplass og minne.
3. Aktiver Supabase-hovedprosjektet og test databaseforbindelsen. Neon skal bare brukes etter en prøvd gjenoppretting. Kjør manglende SQL-migrasjoner, inkludert personvernrutinen, i riktig database.
4. Kontroller databehandleravtale, behandlingssted, backup og loggoppbevaring for Gigahost i personvernoversikten før trafikk flyttes.

## Kjør appen uten å endre DNS

```sh
git clone --branch codex/forenkle-vedoy-assist https://github.com/leandervedoy/Vedoy-Assist.git /opt/vedoy-assist
cd /opt/vedoy-assist
cp deploy/gigahost/env.example .env.gigahost
chmod 600 .env.gigahost
# Fyll inn faktiske verdier direkte på serveren. Ikke kopier hemmeligheter til Git.
docker compose --env-file .env.gigahost -f compose.gigahost.yaml up -d --build
curl -fsS http://127.0.0.1:3130/api/health
curl -sS http://127.0.0.1:3130/api/status
```

`NEXT_PUBLIC_SUPABASE_URL` og `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` brukes også under bygging. Kjør bygg på nytt når disse endres. `OPENAI_API_KEY`, databasepassord, adminnøkkel, Resend og Stripe er kun runtime-hemmeligheter. Lag egen test av Vedi, innlogging, bestilling og betaling før publisering; ikke send en ekte booking eller betaling som test.

For å se appen fra egen maskin før DNS flyttes: `ssh -L 3130:127.0.0.1:3130 <server>` og åpne `http://127.0.0.1:3130`. Denne tunnelen fungerer først når SSH-tilgangen er ordnet.

## HTTPS og domenebytte

Legg `deploy/gigahost/Caddyfile` inn som **egen** site-blokk dersom serveren allerede bruker Caddy. Bruk tilsvarende reverse proxy i eksisterende Nginx eller Apache hvis det er det som er installert. Kontroller at både `vedoyassist.no` og `www.vedoyassist.no` får gyldig HTTPS og at `/api/health`, `/api/status`, `/auth/callback` og Stripe-webhooken rutes til appen.

DNS for domenet ligger nå hos `ns1.hyp.net`, `ns2.hyp.net` og `ns3.hyp.net`. Endre bare nettstedets A/AAAA/CNAME-poster etter at serveren er verifisert; behold MX, SPF, DKIM og øvrige e-postposter. Noter gamle DNS-verdier for rask tilbakeføring. Ikke stopp Vercel før ny løsning har fungert gjennom en observasjonsperiode.

Ved senere oppdateringer: trekk kontrollert inn ny commit på samme gren, kjør `docker compose --env-file .env.gigahost -f compose.gigahost.yaml up -d --build`, og kontroller health/status og loggene. Ved feil: rull tilbake til forrige commit og bygg på nytt, eller sett DNS tilbake til de noterte verdiene.
