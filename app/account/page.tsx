import Link from "next/link";
import { LogIn } from "lucide-react";
import { SiteChrome } from "@/components/SiteChrome";
import { AccountPanel } from "@/components/AccountPanel";
import { supabaseServer } from "@/lib/supabase/server";
export const dynamic="force-dynamic";

export default async function AccountPage(){const supabase=await supabaseServer();const user=supabase?(await supabase.auth.getUser()).data.user:null;return <SiteChrome><main id="main" className="account-page"><section className="container account-card">{user?<AccountPanel email={user.email||"Vedøy-bruker"}/>:<><h1>Du er ikke logget inn</h1><p>Logg inn eller registrer deg for å få tilgang til kursene.</p><Link className="cta" href="/login"><LogIn size={17}/> Logg inn</Link></>}</section></main></SiteChrome>}
