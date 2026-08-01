"use client";

import { CheckCircle2, LogOut, UserRound } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

export function AccountPanel({email}:{email:string}){const[showSuccess,setShowSuccess]=useState(false);useEffect(()=>{const params=new URLSearchParams(location.search);setShowSuccess(params.has("login")||params.has("welcome")||params.has("verified"));if(params.size)history.replaceState({},"","/account");},[]);async function logout(){await supabaseBrowser()?.auth.signOut();localStorage.removeItem("vedoy-session-mode");sessionStorage.removeItem("vedoy-session-active");location.assign("/");}return <>{showSuccess&&<div className="account-success" role="status"><CheckCircle2 size={24}/><span><b>Du er nå logget inn</b>Kontoen din er aktiv og klar til bruk.</span></div>}<span className="eyebrow"><UserRound size={15}/> Vedøy Login</span><h1>Kontoen din</h1><p>Logget inn som <b>{email}</b>.</p><div className="account-benefits"><span>✓ Tilgang til Vedøy-kurs</span><span>✓ Fremdrift og tjenester kan knyttes til samme konto</span><span>✓ Samme identitet kan brukes i andre Vedøy-prosjekter</span></div><button className="account-logout" onClick={()=>void logout()}><LogOut size={16}/> Logg ut</button></>}
