"use client";

import { Calculator, Check, Folder, Globe2, Image as ImageIcon, Monitor, Power, RotateCcw, Search, X } from "lucide-react";
import { useEffect, useState } from "react";

type WindowName = "files" | "browser" | "calculator" | null;

const challenges = [
  { text: "Åpne Start-menyen", test: (start: boolean, window: WindowName) => start && !window },
  { text: "Åpne Filutforsker", test: (_start: boolean, window: WindowName) => window === "files" },
  { text: "Åpne mappen Dokumenter", test: (_start: boolean, window: WindowName, folder: string) => window === "files" && folder === "Dokumenter" },
  { text: "Åpne nettleseren", test: (_start: boolean, window: WindowName) => window === "browser" },
];

export function FakePCSimulator({ onComplete }: { onComplete?: () => void }) {
  const [startOpen, setStartOpen] = useState(false);
  const [activeWindow, setActiveWindow] = useState<WindowName>(null);
  const [folder, setFolder] = useState("Hjem");
  const [challenge, setChallenge] = useState(0);
  const [notice, setNotice] = useState("Klikk på Start-knappen nederst til venstre.");
  const isComplete = challenge === challenges.length;

  useEffect(() => {
    if (isComplete) onComplete?.();
  }, [isComplete, onComplete]);

  function check(start: boolean, window: WindowName, currentFolder = folder) {
    if (challenges[challenge]?.test(start, window, currentFolder)) {
      const next = challenge + 1;
      setChallenge(next);
      setNotice(next === challenges.length ? "Flott! Du har fullført øvelsesdelen. Kurset fortsetter under den virtuelle PC-en." : `Bra! Neste: ${challenges[next].text}.`);
    }
  }

  function toggleStart() {
    const next = !startOpen;
    setStartOpen(next);
    check(next, activeWindow);
  }

  function openWindow(window: Exclude<WindowName, null>) {
    setActiveWindow(window);
    setStartOpen(false);
    check(false, window);
  }

  function reset() {
    setStartOpen(false); setActiveWindow(null); setFolder("Hjem"); setChallenge(0);
    setNotice("Klikk på Start-knappen nederst til venstre.");
  }

  return (
    <section className="pc-lab" aria-label="Virtuell øvelses-PC">
      <div className="pc-lab-heading">
        <div><span className="eyebrow"><Monitor size={15} /> Prøv selv</span><h3>Virtuell øvelses-PC</h3><p>Dette er en trygg tegnet PC. Ingenting du gjør her påvirker din ekte maskin.</p></div>
        <button onClick={reset}><RotateCcw size={15} /> Start på nytt</button>
      </div>
      <div className="pc-challenge"><span>{challenge < challenges.length ? `Oppgave ${challenge + 1} av ${challenges.length}` : "Fullført"}</span><p>{notice}</p><div>{challenges.map((_, index) => <i key={index} className={index < challenge ? "done" : index === challenge ? "active" : ""}>{index < challenge ? <Check size={11} /> : index + 1}</i>)}</div></div>

      <div className="pc-hardware">
        <div className="pc-screen">
          <div className="pc-desktop">
            <button className="desktop-icon" onDoubleClick={() => openWindow("files")} onClick={() => setNotice("Tips: Dobbeltklikk ikonet for å åpne det.")}><Folder size={30} fill="currentColor" /><span>Mine filer</span></button>
            <button className="desktop-icon" onDoubleClick={() => openWindow("browser")} onClick={() => setNotice("Tips: Dobbeltklikk ikonet for å åpne det.")}><Globe2 size={30} /><span>Nettleser</span></button>

            {activeWindow && <div className="fake-window">
              <header><span>{activeWindow === "files" ? "Filutforsker" : activeWindow === "browser" ? "Vedøy-nettleser" : "Kalkulator"}</span><button onClick={() => setActiveWindow(null)} aria-label="Lukk vindu"><X size={15} /></button></header>
              {activeWindow === "files" && <div className="file-app"><aside>{["Hjem", "Dokumenter", "Bilder"].map(item => <button className={folder === item ? "selected" : ""} key={item} onClick={() => { setFolder(item); check(false, "files", item); }}>{item === "Bilder" ? <ImageIcon size={16} /> : <Folder size={16} />} {item}</button>)}</aside><main><strong>{folder}</strong><div className="file-items">{folder === "Dokumenter" ? <><span><Folder size={25} /> Mine øvelser</span><span>Velkommen.txt</span></> : folder === "Bilder" ? <span><ImageIcon size={25} /> Feriebilder</span> : <span>Velg en mappe til venstre.</span>}</div></main></div>}
              {activeWindow === "browser" && <div className="browser-app"><div><Search size={14} /><span>https://vedoy.com</span></div><main><Globe2 size={38} /><strong>Du er på en trygg øvingsside</strong><p>Kontroller alltid adressen øverst før du skriver inn informasjon.</p></main></div>}
              {activeWindow === "calculator" && <div className="calculator-app"><output>42</output><div>{["7","8","9","4","5","6","1","2","3","0","+","="].map(key => <button key={key}>{key}</button>)}</div></div>}
            </div>}

            {startOpen && <div className="fake-start"><strong>Start</strong><label><Search size={14} /><input aria-label="Søk i øvelses-PC" placeholder="Søk etter et program" /></label><div><button onClick={() => openWindow("files")}><Folder size={22} />Filutforsker</button><button onClick={() => openWindow("browser")}><Globe2 size={22} />Nettleser</button><button onClick={() => openWindow("calculator")}><Calculator size={22} />Kalkulator</button></div><button className="fake-power" onClick={() => setNotice("Dette er bare en øvelse – PC-en ble ikke slått av.")}><Power size={16} /> Av/på</button></div>}
            <div className="fake-taskbar"><button className={startOpen ? "start-active" : ""} onClick={toggleStart} aria-label="Start"><span className="windows-mark"><i /><i /><i /><i /></span></button><button onClick={() => openWindow("files")} aria-label="Filutforsker"><Folder size={20} fill="currentColor" /></button><button onClick={() => openWindow("browser")} aria-label="Nettleser"><Globe2 size={20} /></button><span className="fake-clock">10:24<br /><small>22.07.2026</small></span></div>
          </div>
        </div>
        <div className="pc-neck" /><div className="pc-foot" />
      </div>
      <p className="pc-lab-help">Bruk ett klikk på knappene. Skrivebordsikonene åpnes med dobbeltklikk – akkurat som på en vanlig PC.</p>
      {isComplete && <div className="pc-lab-complete"><Check size={18} /><div><strong>Øvelsesdelen er ferdig</strong><p>Du er ikke ferdig med kurset ennå. Fortsett med forklaringen og oppgavene rett under.</p></div></div>}
    </section>
  );
}
