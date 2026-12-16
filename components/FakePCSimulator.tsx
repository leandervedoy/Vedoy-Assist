"use client";

import {
  Calculator, Check, FileText, Folder, Globe2, Image as ImageIcon, Monitor, Plus,
  Power, RefreshCw, RotateCcw, Search, Settings, ShieldCheck, X,
} from "lucide-react";
import { useEffect, useState } from "react";

type WindowName = "files" | "browser" | "calculator" | "settings" | null;

const scenarios = [
  {
    title: "Skrivebord og programmer",
    intro: "Finn Start-menyen og åpne programmer på den virtuelle PC-en.",
    tasks: [
      { action: "start", text: "Åpne Start-menyen" },
      { action: "files", text: "Åpne Filutforsker" },
      { action: "documents", text: "Åpne mappen Dokumenter" },
      { action: "browser", text: "Åpne nettleseren" },
    ],
  },
  {
    title: "Mapper og filer",
    intro: "Opprett og åpne en mappe uten å påvirke filer på din ekte PC.",
    tasks: [
      { action: "files", text: "Åpne Filutforsker" },
      { action: "documents", text: "Velg Dokumenter" },
      { action: "create-folder", text: "Trykk Ny mappe" },
      { action: "open-folder", text: "Åpne mappen Mine øvelser" },
    ],
  },
  {
    title: "Trygg bruk av nettleseren",
    intro: "Øv på adressefelt og faner på en trygg, simulert nettside.",
    tasks: [
      { action: "browser", text: "Åpne nettleseren" },
      { action: "visit-nrk", text: "Skriv nrk.no og trykk Gå" },
      { action: "new-tab", text: "Åpne en ny fane med plusstegnet" },
      { action: "close-tab", text: "Lukk den nye fanen med krysset" },
    ],
  },
  {
    title: "Oppdater og avslutt riktig",
    intro: "Se etter en trygg oppdatering og avslutt den virtuelle PC-en riktig.",
    tasks: [
      { action: "start", text: "Åpne Start-menyen" },
      { action: "settings", text: "Åpne Innstillinger" },
      { action: "check-updates", text: "Trykk Se etter oppdateringer" },
      { action: "shutdown", text: "Åpne Start og velg Av/på" },
    ],
  },
] as const;

export function FakePCSimulator({ lessonIndex = 0, onComplete }: { lessonIndex?: number; onComplete?: () => void }) {
  const scenario = scenarios[lessonIndex] || scenarios[0];
  const [startOpen, setStartOpen] = useState(false);
  const [activeWindow, setActiveWindow] = useState<WindowName>(null);
  const [folder, setFolder] = useState("Hjem");
  const [folderCreated, setFolderCreated] = useState(false);
  const [challenge, setChallenge] = useState(0);
  const [notice, setNotice] = useState(`Neste: ${scenario.tasks[0].text}.`);
  const [address, setAddress] = useState("https://vedoy.com");
  const [tabCount, setTabCount] = useState(1);
  const [updatesChecked, setUpdatesChecked] = useState(false);
  const isComplete = challenge === scenario.tasks.length;

  useEffect(() => {
    reset();
  }, [lessonIndex]);

  useEffect(() => {
    if (isComplete) onComplete?.();
  }, [isComplete, onComplete]);

  function record(action: string) {
    if (scenario.tasks[challenge]?.action !== action) return;
    const next = challenge + 1;
    setChallenge(next);
    setNotice(next === scenario.tasks.length
      ? "Flott! Du har fullført alle oppgavene i denne virtuelle leksjonen."
      : `Bra! Neste: ${scenario.tasks[next].text}.`);
  }

  function toggleStart() {
    const next = !startOpen;
    setStartOpen(next);
    if (next) record("start");
  }

  function openWindow(window: Exclude<WindowName, null>) {
    setActiveWindow(window);
    setStartOpen(false);
    record(window);
  }

  function chooseFolder(item: string) {
    setFolder(item);
    if (item === "Dokumenter") record("documents");
  }

  function createFolder() {
    setFolderCreated(true);
    record("create-folder");
  }

  function visitAddress() {
    if (address.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "") === "nrk.no") {
      setAddress("https://nrk.no");
      record("visit-nrk");
    } else {
      setNotice("Skriv nrk.no i adressefeltet for å fortsette.");
    }
  }

  function addTab() {
    setTabCount(2);
    record("new-tab");
  }

  function closeTab() {
    if (tabCount > 1) {
      setTabCount(1);
      record("close-tab");
    }
  }

  function reset() {
    setStartOpen(false);
    setActiveWindow(null);
    setFolder("Hjem");
    setFolderCreated(false);
    setChallenge(0);
    setNotice(`Neste: ${scenario.tasks[0].text}.`);
    setAddress("https://vedoy.com");
    setTabCount(1);
    setUpdatesChecked(false);
  }

  return (
    <section className="pc-lab" aria-label={`Virtuell øvelses-PC: ${scenario.title}`}>
      <div className="pc-lab-heading">
        <div><span className="eyebrow"><Monitor size={15} /> Virtuell leksjon</span><h3>{scenario.title}</h3><p>{scenario.intro} Ingenting påvirker din ekte maskin.</p></div>
        <button onClick={reset}><RotateCcw size={15} /> Start på nytt</button>
      </div>
      <div className="pc-challenge">
        <span>{challenge < scenario.tasks.length ? `Oppgave ${challenge + 1} av ${scenario.tasks.length}` : "Leksjonen er fullført"}</span>
        <p>{notice}</p>
        <div>{scenario.tasks.map((_, index) => <i key={index} className={index < challenge ? "done" : index === challenge ? "active" : ""}>{index < challenge ? <Check size={11} /> : index + 1}</i>)}</div>
      </div>

      <div className="pc-hardware">
        <div className="pc-screen">
          <div className="pc-desktop">
            <button className="desktop-icon" onDoubleClick={() => openWindow("files")} onClick={() => setNotice("Tips: Dobbeltklikk ikonet for å åpne det.")}><Folder size={30} fill="currentColor" /><span>Mine filer</span></button>
            <button className="desktop-icon" onDoubleClick={() => openWindow("browser")} onClick={() => setNotice("Tips: Dobbeltklikk ikonet for å åpne det.")}><Globe2 size={30} /><span>Nettleser</span></button>

            {activeWindow && <div className="fake-window">
              <header>
                <span>{activeWindow === "files" ? "Filutforsker" : activeWindow === "browser" ? "Vedøy-nettleser" : activeWindow === "settings" ? "Innstillinger" : "Kalkulator"}</span>
                <button onClick={() => setActiveWindow(null)} aria-label="Lukk vindu"><X size={15} /></button>
              </header>

              {activeWindow === "files" && <div className="file-app">
                <aside>{["Hjem", "Dokumenter", "Bilder"].map(item => <button className={folder === item ? "selected" : ""} key={item} onClick={() => chooseFolder(item)}>{item === "Bilder" ? <ImageIcon size={16} /> : <Folder size={16} />} {item}</button>)}</aside>
                <main>
                  <div className="file-toolbar"><strong>{folder}</strong>{folder === "Dokumenter" && <button onClick={createFolder}><Plus size={13} /> Ny mappe</button>}</div>
                  <div className="file-items">
                    {folder === "Dokumenter" ? <>
                      {folderCreated && <button className="file-folder" onDoubleClick={() => record("open-folder")} onClick={() => setNotice("Tips: Dobbeltklikk mappen for å åpne den.")}><Folder size={25} /> Mine øvelser</button>}
                      <span><FileText size={25} /> Velkommen.txt</span>
                    </> : folder === "Bilder" ? <span><ImageIcon size={25} /> Feriebilder</span> : <span>Velg en mappe til venstre.</span>}
                  </div>
                </main>
              </div>}

              {activeWindow === "browser" && <div className="browser-app">
                <div className="browser-tabs"><span>Vedøy</span>{tabCount > 1 && <span>Ny fane <button onClick={closeTab} aria-label="Lukk ny fane"><X size={11} /></button></span>}<button onClick={addTab} aria-label="Ny fane"><Plus size={13} /></button></div>
                <label className="browser-address"><Search size={14} /><input aria-label="Adressefelt" value={address} onChange={event => setAddress(event.target.value)} onKeyDown={event => { if (event.key === "Enter") visitAddress(); }} /><button onClick={visitAddress}>Gå</button></label>
                <main><Globe2 size={38} /><strong>{address.includes("nrk.no") ? "NRK – trygg øvingsvisning" : "Du er på en trygg øvingsside"}</strong><p>Kontroller alltid adressen øverst før du skriver inn informasjon.</p></main>
              </div>}

              {activeWindow === "settings" && <div className="settings-pc-app">
                <ShieldCheck size={34} /><h4>Windows Update</h4>
                <p>{updatesChecked ? "PC-en er oppdatert. Ingen nye oppdateringer akkurat nå." : "Oppdateringer gjør PC-en tryggere og retter feil."}</p>
                <button onClick={() => { setUpdatesChecked(true); record("check-updates"); }}><RefreshCw size={15} /> Se etter oppdateringer</button>
              </div>}

              {activeWindow === "calculator" && <div className="calculator-app"><output>42</output><div>{["7","8","9","4","5","6","1","2","3","0","+","="].map(key => <button key={key}>{key}</button>)}</div></div>}
            </div>}

            {startOpen && <div className="fake-start">
              <strong>Start</strong>
              <label><Search size={14} /><input aria-label="Søk i øvelses-PC" placeholder="Søk etter et program" /></label>
              <div>
                <button onClick={() => openWindow("files")}><Folder size={22} />Filutforsker</button>
                <button onClick={() => openWindow("browser")}><Globe2 size={22} />Nettleser</button>
                <button onClick={() => openWindow("settings")}><Settings size={22} />Innstillinger</button>
                <button onClick={() => openWindow("calculator")}><Calculator size={22} />Kalkulator</button>
              </div>
              <button className="fake-power" onClick={() => { setStartOpen(false); setActiveWindow(null); record("shutdown"); }}><Power size={16} /> Av/på</button>
            </div>}

            <div className="fake-taskbar">
              <button className={startOpen ? "start-active" : ""} onClick={toggleStart} aria-label="Start"><span className="windows-mark"><i /><i /><i /><i /></span></button>
              <button onClick={() => openWindow("files")} aria-label="Filutforsker"><Folder size={20} fill="currentColor" /></button>
              <button onClick={() => openWindow("browser")} aria-label="Nettleser"><Globe2 size={20} /></button>
              <span className="fake-clock">10:24<br /><small>30.07.2026</small></span>
            </div>
          </div>
        </div>
        <div className="pc-neck" /><div className="pc-foot" />
      </div>
      <p className="pc-lab-help">Bruk ett klikk på knapper. Ikoner og mapper på skrivebordet åpnes med dobbeltklikk.</p>
      {isComplete && <div className="pc-lab-complete"><Check size={18} /><div><strong>Virtuell leksjon fullført</strong><p>Marker leksjonen som fullført og gå videre til neste virtuelle del.</p></div></div>}
    </section>
  );
}
