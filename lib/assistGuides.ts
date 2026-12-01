export const assistGuides = [
  {
    id: "guide-wifi",
    matches: /wi[ -]?fi|trådløst nett|wireless|ruter|router/i,
    nb: {
      question: "Wi-Fi virker ikke",
      steps: [
        "Sjekk at flymodus er av og at enheten er koblet til riktig Wi-Fi-nett.",
        "Prøv samme nett på en annen enhet. Hvis begge er frakoblet, trekk strømmen fra ruteren i 30 sekunder og koble den til igjen.",
        "Vent til ruteren er i gang. Sjekk driftsmeldinger hos internettleverandøren hvis nettet fortsatt er nede.",
      ],
    },
    en: {
      question: "Wi-Fi isn’t working",
      steps: [
        "Check that airplane mode is off and your device is connected to the right Wi-Fi network.",
        "Try the same network on another device. If both are offline, unplug the router for 30 seconds, then plug it back in.",
        "Wait for the router to start. If the connection is still down, check your internet provider for outages.",
      ],
    },
  },
  {
    id: "guide-mobil",
    matches: /(?:mobil|telefon|phone).*(?:treg|slow)|(?:treg|slow).*(?:mobil|telefon|phone)/i,
    nb: {
      question: "Mobilen min er treg",
      steps: [
        "Start mobilen på nytt og se om den fortsatt er treg.",
        "Sjekk ledig lagringsplass i Innstillinger. Fjern nedlastinger eller apper du vet at du kan slette.",
        "Sjekk om det finnes system- eller appoppdateringer. Hvis bare én app er treg, begynn med den.",
      ],
    },
    en: {
      question: "My phone is slow",
      steps: [
        "Restart your phone and check if it is still slow.",
        "Check available storage in Settings. Remove downloads or apps you know you can delete.",
        "Check for system or app updates. If only one app is slow, start with that one.",
      ],
    },
  },
  {
    id: "guide-svindel",
    matches: /svindel|phishing|scam|mistenkelig melding|suspicious message/i,
    nb: {
      question: "Er denne meldingen svindel?",
      steps: [
        "La lenker og vedlegg ligge. Del aldri passord eller BankID-koder.",
        "Sjekk meldingen ved å åpne avsenderens offisielle app eller nettside. Bruk et telefonnummer du selv finner.",
        "Kontakt banken med en gang hvis du har delt BankID- eller kortopplysninger.",
      ],
    },
    en: {
      question: "Is this message a scam?",
      steps: [
        "Avoid opening links or attachments. Never share passwords or BankID codes.",
        "Check the message through the sender’s official app or website. Use a phone number you look up yourself.",
        "Contact your bank immediately if you shared BankID or card details.",
      ],
    },
  },
];
