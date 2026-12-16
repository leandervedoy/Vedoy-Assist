"use client";

import { ArrowLeft, Camera, Check, Image as ImageIcon, MessageCircle, Phone, RotateCcw, Settings, Wifi } from "lucide-react";
import { useState } from "react";

type Screen = "home" | "settings" | "wifi" | "photos" | "camera";

export function MobileSimulator({ platform }: { platform: "iphone" | "android" }) {
  const [screen, setScreen] = useState<Screen>("home");
  const [wifiOn, setWifiOn] = useState(true);
  const [connected, setConnected] = useState(false);
  const [photoTaken, setPhotoTaken] = useState(false);
  const [step, setStep] = useState(0);
  const isIphone = platform === "iphone";
  const tasks = ["Åpne Innstillinger", "Åpne Wi‑Fi", "Koble til Vedøy Gjest", "Gå hjem og åpne Kamera", "Ta et bilde"];

  function go(next: Screen) {
    setScreen(next);
    if (step === 0 && next === "settings") setStep(1);
    if (step === 1 && next === "wifi") setStep(2);
    if (step === 3 && next === "camera") setStep(4);
  }

  function connect() {
    if (!wifiOn) return;
    setConnected(true);
    if (step === 2) setStep(3);
  }

  function takePhoto() {
    setPhotoTaken(true);
    if (step === 4) setStep(5);
  }

  function reset() { setScreen("home"); setWifiOn(true); setConnected(false); setPhotoTaken(false); setStep(0); }

  const apps = [
    { label: "Innstillinger", icon: <Settings />, action: () => go("settings"), className: "settings-app" },
    { label: "Kamera", icon: <Camera />, action: () => go("camera"), className: "camera-app" },
    { label: isIphone ? "Bilder" : "Foto", icon: <ImageIcon />, action: () => go("photos"), className: "photos-app" },
    { label: "Meldinger", icon: <MessageCircle />, action: () => undefined, className: "messages-app" },
  ];

  return (
    <section className={`mobile-lab ${platform}`} aria-label={`Virtuell ${isIphone ? "iPhone" : "Android-mobil"}`}>
      <div className="mobile-lab-copy">
        <span className="eyebrow">Interaktiv øvelse</span><h3>Prøv en virtuell {isIphone ? "iPhone" : "Android"}</h3>
        <p>Trykk på den tegnede mobilen. Øvelsen påvirker ikke din ekte telefon.</p>
        <div className="mobile-task"><span>{step < tasks.length ? `Oppgave ${step + 1} av ${tasks.length}` : "Alle oppgaver fullført"}</span><strong>{step < tasks.length ? tasks[step] : "Flott jobbet!"}</strong><div>{tasks.map((_, index) => <i key={index} className={index < step ? "done" : index === step ? "active" : ""}>{index < step ? <Check size={10} /> : index + 1}</i>)}</div></div>
        <button className="mobile-reset" onClick={reset}><RotateCcw size={15} /> Start på nytt</button>
      </div>

      <div className="phone-shell">
        <div className={isIphone ? "phone-notch" : "phone-camera"} />
        <div className="phone-status"><span>10:24</span><span><Wifi size={13} /> 87%</span></div>
        <div className="phone-display">
          {screen === "home" && <div className="mobile-home"><div className="mobile-date"><small>{isIphone ? "Tirsdag 22. juli" : "Tirs. 22. juli"}</small><strong>10:24</strong></div><div className="app-grid">{apps.map(app => <button key={app.label} onClick={app.action}><span className={app.className}>{app.icon}</span><small>{app.label}</small></button>)}</div><div className="phone-dock"><button><Phone /></button><button onClick={() => go("photos")}><ImageIcon /></button><button><MessageCircle /></button></div></div>}

          {screen === "settings" && <div className="mobile-panel"><header><button onClick={() => go("home")}><ArrowLeft size={18} /></button><strong>Innstillinger</strong></header><div className="settings-list"><button onClick={() => go("wifi")}><span><Wifi size={18} /> Wi‑Fi</span><small>{connected ? "Vedøy Gjest" : wifiOn ? "På" : "Av"} ›</small></button><button><span>🔔 Varsler</span><small>›</small></button><button><span>🔒 Sikkerhet</span><small>›</small></button><button><span>🔋 Batteri</span><small>87% ›</small></button></div></div>}

          {screen === "wifi" && <div className="mobile-panel"><header><button onClick={() => go("settings")}><ArrowLeft size={18} /></button><strong>Wi‑Fi</strong></header><div className="wifi-toggle"><span>Wi‑Fi</span><button className={wifiOn ? "on" : ""} onClick={() => { setWifiOn(!wifiOn); setConnected(false); }} aria-label="Slå Wi-Fi av eller på"><i /></button></div>{wifiOn && <div className="network-list"><small>VELG ET NETTVERK</small><button onClick={connect}><span>{connected && <Check size={15} />} Vedøy Gjest</span><Wifi size={16} /></button><button><span>Hjemmenettverk 🔒</span><Wifi size={16} /></button></div>}</div>}

          {screen === "camera" && <div className="camera-screen"><div className="camera-view"><span>{photoTaken ? "Bildet er tatt!" : "VEDØY"}</span></div><div className="camera-controls"><button onClick={() => go("photos")} className="last-photo">{photoTaken ? <Check /> : <ImageIcon />}</button><button onClick={takePhoto} className="shutter" aria-label="Ta bilde"><i /></button><button onClick={() => go("home")}><ArrowLeft /></button></div></div>}

          {screen === "photos" && <div className="mobile-panel"><header><button onClick={() => go("home")}><ArrowLeft size={18} /></button><strong>{isIphone ? "Bilder" : "Google Foto"}</strong></header><div className="photo-grid">{photoTaken && <div><Check size={24} /><span>Nytt bilde</span></div>}<div><ImageIcon /><span>Ferie</span></div><div><ImageIcon /><span>Familie</span></div></div></div>}
        </div>
        <button className={isIphone ? "iphone-home" : "android-home"} onClick={() => go("home")} aria-label="Gå til hjemskjermen">{isIphone ? <i /> : <span>●</span>}</button>
      </div>
    </section>
  );
}
