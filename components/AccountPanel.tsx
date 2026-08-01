"use client";

import { LogOut, UserRound } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";

export function AccountPanel({email}:{email:string}){async function logout(){await supabaseBrowser()?.auth.signOut();localStorage.removeItem("vedoy-session-mode");sessionStorage.removeItem("vedoy-session-active");location.assign("/");}return <><span className="eyebrow"><UserRound size={15}/> Vedøy Login</span><h1>Kontoen din</h1><p>Logget inn som <b>{email}</b>.</p><div className="account-benefits"><span>✓ Tilgang til Vedøy-kurs</span><span>✓ Fremdrift og tjenester kan knyttes til samme konto</span><span>✓ Samme identitet kan brukes i andre Vedøy-prosjekter</span></div><button className="account-logout" onClick={()=>void logout()}><LogOut size={16}/> Logg ut</button></>}
