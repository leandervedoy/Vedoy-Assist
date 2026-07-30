# Vedøy Assist for Android

Android-versjonen bruker en Trusted Web Activity med app-id no.vedoy.assist. Next.js, OpenAI, Supabase og betaling forblir på serveren; ingen hemmelige nøkler skal legges i Android-prosjektet.

1. Publiser webappen slik at https://www.vedoyassist.no/manifest.webmanifest virker.
2. Kjør npm run android:init.
3. Bruk appnavn Vedøy Assist, Application ID no.vedoy.assist, Start URL / og display mode standalone.
4. Oppbevar signing key og passord sikkert og utenfor Git.
5. Kjør npm run android:build.

Etter at signing key er laget, legg SHA-256-fingeravtrykket i public/.well-known/assetlinks.json og redeploy nettstedet. Google Play-versjonen må bruke Google Play Billing for digitale Vedi-poeng og abonnement med mindre kontoen er godkjent for et alternativt betalingsprogram.
