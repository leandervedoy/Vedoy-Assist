import Link from "next/link";
import { LogIn, UserRound } from "lucide-react";
import { SiteChrome } from "@/components/SiteChrome";
import { supabaseServer } from "@/lib/supabase/server";

export default async function AccountPage() {
  const supabase = await supabaseServer(); const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  return <SiteChrome><main id="main" className="account-page"><section className="container account-card"><span className="eyebrow"><UserRound size={15} /> Vedøy Login</span><h1>{user ? "Kontoen din" : "Du er ikke logget inn"}</h1>{user ? <><p>Logget inn som <b>{user.email}</b>.</p><div className="account-benefits"><span>✓ Samme innlogging kan brukes i Vedøy-prosjekter som er koblet til denne Supabase-organisasjonen.</span><span>✓ Roller og tilgang kan administreres sentralt i databasen.</span></div></> : <><p>Logg inn med e-post for å få én felles Vedøy-konto.</p><Link className="cta" href="/login"><LogIn size={17} /> Logg inn</Link></>}</section></main></SiteChrome>;
}
