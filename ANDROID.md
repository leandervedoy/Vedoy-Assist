# Vedøy Assist for Android

Android-versjonen bruker en Trusted Web Activity med app-id
`no.vedoy.assist`. Next.js, OpenAI, Supabase og betaling forblir på serveren;
ingen hemmelige nøkler skal legges i Android-prosjektet.

## Utviklingsbygg

1. Publiser webappen slik at
   `https://www.vedoyassist.no/manifest.webmanifest` virker.
2. Kjør `npm run android:init` for å opprette prosjektet i `android/`.
3. Åpne `android/` i Android Studio, eller kjør `npm run android:debug`.
4. Debug-APK-en finnes i
   `android/app/build/outputs/apk/debug/app-debug.apk`.

## Google Play

Produksjonsnøkkelen og passordet skal oppbevares sikkert og utenfor Git. Når
nøkkelen er laget, legges SHA-256-fingeravtrykket i
`public/.well-known/assetlinks.json` før nettstedet publiseres på nytt.

En Google Play-versjon må bruke Google Play Billing for digitale Vedi-poeng og
abonnement, med mindre kontoen er godkjent for et alternativt
betalingsprogram. Stripe-demoen er derfor ikke en ferdig Play Store-betaling.
