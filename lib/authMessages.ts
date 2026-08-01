export function authErrorMessage(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("email not confirmed")) return "E-postadressen er ikke bekreftet. Åpne bekreftelsesmeldingen vi sendte deg.";
  if (normalized.includes("invalid login")) return "Feil e-post eller passord. Hvis du ikke har konto, velg Registrer.";
  if (normalized.includes("already registered") || normalized.includes("already been registered")) return "Denne e-postadressen er allerede registrert. Logg inn eller velg Glemt passord.";
  if (normalized.includes("rate limit") || normalized.includes("too many")) return "For mange forsøk på kort tid. Vent litt før du prøver igjen.";
  if (normalized.includes("password")) return "Passordet oppfyller ikke sikkerhetskravene. Bruk minst 8 tegn.";
  return "Innloggingen kunne ikke fullføres. Kontroller opplysningene og prøv igjen.";
}
