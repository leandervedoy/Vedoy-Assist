"use client";

import Image from "next/image";
import {
  ArrowDown, Bot, Check, ChevronRight, ImagePlus, Laptop, Lightbulb,
  Mic, MonitorSmartphone, Printer, RefreshCw, Send, ShieldCheck,
  Smartphone, Speaker, Star, ThumbsDown, ThumbsUp, Tv, Wifi, X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Message = { id: string; role: "user" | "assistant"; content: string };

const copy = {
  nb: {
    hello: "Hei! Jeg er Vedøy Assist. Hva trenger du hjelp med i dag?",
    placeholder: "Skriv hva du trenger hjelp med …",
    thinking: "Jeg tenker …",
    send: "Send",
    topics: "Hva kan jeg hjelpe deg med?",
    topicsSub: "Velg et tema for å komme raskt i gang, eller skriv med dine egne ord.",
    worked: "Det virket",
    failed: "Virket ikke",
    book: "Bestill personlig IT-hjelp",
    human: "Trenger du et menneske?",
    humanText: "Vedøy kan hjelpe på telefon, digitalt eller hjemme hos deg.",
    questions: ["Telefonen min er treg", "Wi-Fi virker ikke", "Er denne meldingen svindel?", "TV-en vil ikke strømme", "Skriveren er frakoblet", "Jeg har glemt et passord"],
  },
  en: {
    hello: "Hi! I’m Vedøy Assist. What do you need help with today?",
    placeholder: "Describe what you need help with …",
    thinking: "I’m thinking …",
    send: "Send",
    topics: "What can I help you with?",
    topicsSub: "Choose a topic to get started, or describe it in your own words.",
    worked: "It worked",
    failed: "Did not work",
    book: "Book personal IT help",
    human: "Need a real person?",
    humanText: "Vedøy can help by phone, online or at your home.",
    questions: ["My phone is slow", "Wi-Fi is not working", "Is this message a scam?", "My TV will not stream", "The printer is offline", "I forgot a password"],
  },
};

const icons = [Smartphone, Wifi, ShieldCheck, Tv, Printer, Laptop];

export function AssistApp() {
  const [locale, setLocale] = useState<"nb" | "en">("nb");
  const t = copy[locale];
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState<{ dataUrl: string; name: string } | null>(null);
  const [listening, setListening] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("vedoy-chat");
    setMessages(saved ? JSON.parse(saved) : [{ id: "welcome", role: "assistant", content: t.hello }]);
  }, []);

  useEffect(() => {
    if (messages.length) localStorage.setItem("vedoy-chat", JSON.stringify(messages.slice(-30)));
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  function chooseLanguage(next: "nb" | "en") {
    setLocale(next);
    if (messages.length === 1 && messages[0].id === "welcome") {
      setMessages([{ id: "welcome", role: "assistant", content: copy[next].hello }]);
    }
  }

  function chooseQuestion(question: string) {
    setInput(question);
    document.getElementById("chat")?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => inputRef.current?.focus(), 450);
  }

  function resetChat() {
    const next = [{ id: "welcome", role: "assistant" as const, content: t.hello }];
    setMessages(next);
    localStorage.removeItem("vedoy-chat");
    setInput("");
    setImage(null);
  }

  async function send(text = input) {
    const clean = text.trim();
    if (!clean || busy) return;
    const user = { id: crypto.randomUUID(), role: "user" as const, content: clean };
    const outgoing = [...messages, user];
    const answerId = crypto.randomUUID();
    setMessages([...outgoing, { id: answerId, role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, messages: outgoing.map(({ role, content }) => ({ role, content })), image: image || undefined }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No stream");
      const decoder = new TextDecoder();
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setMessages([...outgoing, { id: answerId, role: "assistant", content: full }]);
      }
      setImage(null);
    } catch (error) {
      setMessages([...outgoing, { id: answerId, role: "assistant", content: error instanceof Error ? error.message : "Noe gikk galt." }]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function onFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 4_000_000) {
      alert(locale === "nb" ? "Velg et bilde under 4 MB." : "Choose an image under 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImage({ dataUrl: String(reader.result), name: file.name });
    reader.readAsDataURL(file);
  }

  function dictate() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(locale === "nb" ? "Talegjenkjenning støttes ikke i denne nettleseren." : "Speech recognition is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = locale === "nb" ? "nb-NO" : "en-US";
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event: any) => setInput((value) => `${value} ${event.results[0][0].transcript}`.trim());
    recognition.start();
  }

  function speak(text: string) {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale === "nb" ? "nb-NO" : "en-US";
    speechSynthesis.speak(utterance);
  }

  return (
    <main id="main">
      <section className="container hero">
        <div className="hero-copy reveal">
          <span className="eyebrow"><ShieldCheck size={16} /> Enkel, trygg og steg for steg</span>
          <h1>Smart teknologihjelp, <em>gjort enkelt.</em></h1>
          <p className="lead">AI-hjelp for PC, mobil, TV, Wi-Fi og mer – forklart rolig på ditt språk.</p>
          <a className="hero-cta" href="#chat">Prøv Vedøy Assist <ChevronRight size={19} /></a>
          <div className="trust">
            <span><Check size={16} /> Ingen registrering</span>
            <span><Check size={16} /> Personvernvennlig</span>
            <span><Check size={16} /> Norsk og engelsk</span>
          </div>
          <div className="hero-art" aria-hidden="true">
            <span className="robot-halo" />
            <Image src="/vedoy-robot-cutout.png" alt="" width={1254} height={1254} priority />
            <span className="float-note"><Star size={16} /> Smartere hver dag.<br />Til din hjelp.</span>
          </div>
        </div>

        <section className="chat-card reveal reveal-delay" id="chat" aria-label="Vedøy Assist chat">
          <header className="chat-head">
            <div className="assistant-avatar"><Bot size={23} /></div>
            <div><b>Vedøy Assist</b><p><span className="status" /> Klar til å hjelpe</p></div>
            <div className="chat-actions">
              <button className="reset-button" onClick={resetChat} aria-label="Start ny samtale" title="Start ny samtale"><RefreshCw size={16} /></button>
              <div className="language-switch" aria-label="Velg språk">
                <button onClick={() => chooseLanguage("nb")} aria-pressed={locale === "nb"}>NB</button>
                <button onClick={() => chooseLanguage("en")} aria-pressed={locale === "en"}>EN</button>
              </div>
            </div>
          </header>
          <div className="messages" aria-live="polite">
            {messages.map((message, index) => (
              <div key={message.id} className={`bubble ${message.role}`}>
                {message.content || <span className="typing"><i /><i /><i /><span className="sr-only">{t.thinking}</span></span>}
                {message.role === "assistant" && message.content && (
                  <div className="feedback">
                    <button onClick={() => speak(message.content)} aria-label="Les svaret høyt"><Speaker size={13} /></button>
                    {index > 0 && <>
                      <button><ThumbsUp size={13} /> {t.worked}</button>
                      <button onClick={() => setInput(locale === "nb" ? "Det virket ikke. Hva prøver vi nå?" : "That did not work. What should we try next?")}><ThumbsDown size={13} /> {t.failed}</button>
                    </>}
                  </div>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="composer">
            {image && <div className="preview"><img src={image.dataUrl} alt="Valgt skjermbilde" /><span>{image.name}</span><button className="icon-button" onClick={() => setImage(null)} aria-label="Fjern bilde"><X size={15} /></button></div>}
            <div className="inputrow">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(event) => onFile(event.target.files?.[0])} />
              <button className="square" onClick={() => fileRef.current?.click()} aria-label="Legg ved skjermbilde"><ImagePlus /></button>
              <button className="square" onClick={dictate} aria-label="Dikter melding" aria-pressed={listening}><Mic className={listening ? "listening" : ""} /></button>
              <textarea ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); } }} placeholder={t.placeholder} aria-label={t.placeholder} rows={1} />
              <button className="send" onClick={() => send()} disabled={busy || !input.trim()}><Send size={18} /><span>{t.send}</span></button>
            </div>
            <p className="hint"><ShieldCheck size={13} /> Del aldri passord, BankID-koder eller kortinformasjon.</p>
          </div>
        </section>
      </section>

      <a href="#tema" className="scroll-cue" aria-label="Se mer"><ArrowDown size={18} /></a>

      <section className="container topics" id="tema">
        <span className="section-kicker">Kom raskt i gang</span>
        <h2 className="section-title">{t.topics}</h2>
        <p className="section-copy">{t.topicsSub}</p>
        <div className="topic-grid">
          {t.questions.map((question, index) => {
            const Icon = icons[index];
            return <button key={question} className="topic" onClick={() => chooseQuestion(question)}><span className="topic-icon"><Icon /></span><span><b>{question}</b><small>{locale === "nb" ? "Start trygg veiledning" : "Start safe guidance"}</small></span><ChevronRight className="topic-arrow" size={18} /></button>;
          })}
        </div>
      </section>

      <section className="container journey" id="slik-fungerer-det">
        <div className="journey-copy">
          <span className="section-kicker">Slik fungerer det</span>
          <h2 className="section-title">Hjelp uten teknisk stress</h2>
          <p className="section-copy">Du beskriver problemet. Vedøy Assist gir ett tydelig steg, lytter til resultatet og tilpasser neste råd.</p>
          <div className="steps">
            <div><span>1</span><p><b>Fortell hva som skjer</b><small>Skriv, snakk eller last opp et skjermbilde.</small></p></div>
            <div><span>2</span><p><b>Prøv ett trygt steg</b><small>Korte forklaringer uten vanskelige ord.</small></p></div>
            <div><span>3</span><p><b>Få mer hjelp ved behov</b><small>Bestill en person når AI ikke er nok.</small></p></div>
          </div>
        </div>
        <div className="journey-visual"><Image src="/how-it-works.png" alt="Vedøy Assist viser hvordan hjelpen fungerer" width={1536} height={1536} /></div>
      </section>

      <section className="container help-band">
        <div className="human-icon"><MonitorSmartphone size={26} /></div>
        <div><span className="help-label">Personlig hjelp</span><h2>{t.human}</h2><p>{t.humanText}</p></div>
        <a className="cta" href="https://vedoy.com">{t.book}<ChevronRight size={18} /></a>
      </section>
    </main>
  );
}
