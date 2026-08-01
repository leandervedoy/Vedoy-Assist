"use client";

import Image from "next/image";
import { CreditBadge } from "@/components/CreditBadge";
import { normalizeChatHistory, type StoredChatMessage } from "@/lib/chatHistory";
import {
  ArrowDown, Bot, Check, ChevronRight, ImagePlus, Laptop, Lightbulb,
  Mic, MonitorSmartphone, Printer, RefreshCw, Send, ShieldCheck,
  Smartphone, Speaker, Star, ThumbsDown, ThumbsUp, Tv, Wifi, X,
} from "lucide-react";
import { Fragment, type ReactNode, useEffect, useRef, useState } from "react";

type Message = StoredChatMessage;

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
    eyebrow: "Enkel, trygg og steg for steg",
    title: <>Smart teknologihjelp, <em>gjort enkelt.</em></>,
    lead: "AI-hjelp for PC, mobil, TV, Wi-Fi og mer – forklart rolig på ditt språk.",
    try: "Prøv Vedøy Assist",
    ctaNote: "10 gratis spørsmål hver dag • Ingen registrering",
    trust: ["Ingen registrering", "Personvernvennlig", "Norsk og engelsk"],
    ready: "Klar til å hjelpe",
    safe: "Del aldri passord, BankID-koder eller kortinformasjon.",
    quick: "Kom raskt i gang",
    smarter: <>Smartere hver dag.<br />Til din hjelp.</>,
    reset: "Start ny samtale", language: "Velg språk", read: "Les svaret høyt",
    attach: "Legg ved skjermbilde", dictate: "Dikter melding", remove: "Fjern bilde", more: "Se mer",
    journeyKicker: "Slik fungerer det", journeyTitle: "Hjelp uten teknisk stress",
    journeyText: "Du beskriver problemet. Vedøy Assist gir ett tydelig steg, lytter til resultatet og tilpasser neste råd.",
    steps: [
      ["Fortell hva som skjer", "Skriv, snakk eller last opp et skjermbilde."],
      ["Prøv ett trygt steg", "Korte forklaringer uten vanskelige ord."],
      ["Få mer hjelp ved behov", "Bestill en person når AI ikke er nok."],
    ],
    personal: "Personlig hjelp", journeyAlt: "Vedøy Assist viser hvordan hjelpen fungerer",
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
    eyebrow: "Simple, safe and step by step",
    title: <>Smart technology help, <em>made simple.</em></>,
    lead: "AI help for PC, mobile, TV, Wi-Fi and more – calmly explained in your language.",
    try: "Try Vedøy Assist",
    ctaNote: "10 free questions every day • No registration",
    trust: ["No registration", "Privacy friendly", "Norwegian and English"],
    ready: "Ready to help",
    safe: "Never share passwords, BankID codes or card information.",
    quick: "Get started quickly",
    smarter: <>Smarter every day.<br />Here to help you.</>,
    reset: "Start a new conversation", language: "Choose language", read: "Read the answer aloud",
    attach: "Attach screenshot", dictate: "Dictate message", remove: "Remove image", more: "See more",
    journeyKicker: "How it works", journeyTitle: "Help without technical stress",
    journeyText: "Describe the problem. Vedøy Assist gives you one clear step, listens to the result and adapts the next suggestion.",
    steps: [
      ["Tell us what is happening", "Write, speak or upload a screenshot."],
      ["Try one safe step", "Short explanations without difficult words."],
      ["Get more help if needed", "Book a person when AI is not enough."],
    ],
    personal: "Personal help", journeyAlt: "Vedøy Assist explains how the help works",
    questions: ["My phone is slow", "Wi-Fi is not working", "Is this message a scam?", "My TV will not stream", "The printer is offline", "I forgot a password"],
  },
};

const assistantCopy = {
  ...copy,
  nb: {
    ...copy.nb,
    hello: "Hei! Jeg heter Vedi. Hva trenger du hjelp med i dag?",
    try: "Prøv Vedi",
    journeyText: "Du beskriver problemet. Vedi gir ett tydelig steg, lytter til resultatet og tilpasser neste råd.",
    journeyAlt: "Vedi viser hvordan hjelpen fungerer",
  },
  en: {
    ...copy.en,
    hello: "Hi! I’m Vedi. What do you need help with today?",
    try: "Try Vedi",
    journeyText: "Describe the problem. Vedi gives you one clear step, listens to the result and adapts the next suggestion.",
    journeyAlt: "Vedi explains how the help works",
  },
};

const icons = [Smartphone, Wifi, ShieldCheck, Tv, Printer, Laptop];

function inlineFormat(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|__[^_]+__|\+\+[^+]+\+\+|`[^`]+`|\*[^*]+\*|_[^_]+_)/g);
  return tokens.filter(Boolean).map((token, index) => {
    if (token.startsWith("**") && token.endsWith("**")) return <strong key={index}>{token.slice(2, -2)}</strong>;
    if ((token.startsWith("__") && token.endsWith("__")) || (token.startsWith("++") && token.endsWith("++"))) {
      return <u key={index}>{token.slice(2, -2)}</u>;
    }
    if (token.startsWith("`") && token.endsWith("`")) return <code key={index}>{token.slice(1, -1)}</code>;
    if ((token.startsWith("*") && token.endsWith("*")) || (token.startsWith("_") && token.endsWith("_"))) {
      return <em key={index}>{token.slice(1, -1)}</em>;
    }
    return <Fragment key={index}>{token}</Fragment>;
  });
}

function FormattedMessage({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index])) items.push(lines[index++].replace(/^[-*]\s+/, ""));
      blocks.push(<ul key={`ul-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{inlineFormat(item)}</li>)}</ul>);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index])) items.push(lines[index++].replace(/^\d+\.\s+/, ""));
      blocks.push(<ol key={`ol-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{inlineFormat(item)}</li>)}</ol>);
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      blocks.push(<strong className="message-heading" key={`heading-${index}`}>{inlineFormat(heading[2])}</strong>);
      index += 1;
      continue;
    }
    if (/^>\s+/.test(line)) {
      blocks.push(<blockquote key={`quote-${index}`}>{inlineFormat(line.replace(/^>\s+/, ""))}</blockquote>);
      index += 1;
      continue;
    }
    blocks.push(<p key={`p-${index}`}>{inlineFormat(line)}</p>);
    index += 1;
  }

  return <div className="message-content">{blocks}</div>;
}

export function AssistApp() {
  const [locale, setLocale] = useState<"nb" | "en">("nb");
  const t = assistantCopy[locale];
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState<{ dataUrl: string; name: string } | null>(null);
  const [listening, setListening] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedLocale = localStorage.getItem("vedoy-locale") === "en" ? "en" : "nb";
    setLocale(savedLocale);
    document.documentElement.lang = savedLocale === "nb" ? "nb" : "en";
    const saved = localStorage.getItem("vedoy-chat");
    let history: Message[] = [];
    try { history = saved ? normalizeChatHistory(JSON.parse(saved)) : []; } catch { localStorage.removeItem("vedoy-chat"); }
    setMessages(history.length ? history : [{ id: "welcome", role: "assistant", content: assistantCopy[savedLocale].hello }]);
    const syncLanguage = (event: Event) => {
      const next = (event as CustomEvent<"nb" | "en">).detail;
      if (next === "nb" || next === "en") {
        setLocale(next);
        setMessages((current) => current.length === 1 && current[0].id === "welcome"
          ? [{ id: "welcome", role: "assistant", content: assistantCopy[next].hello }]
          : current);
      }
    };
    window.addEventListener("vedoy-language-change", syncLanguage);
    return () => window.removeEventListener("vedoy-language-change", syncLanguage);
  }, []);

  useEffect(() => {
    const persistentMessages = normalizeChatHistory(messages);
    if (persistentMessages.length) localStorage.setItem("vedoy-chat", JSON.stringify(persistentMessages));
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  function chooseLanguage(next: "nb" | "en") {
    setLocale(next);
    localStorage.setItem("vedoy-locale", next);
    document.documentElement.lang = next === "nb" ? "nb" : "en";
    window.dispatchEvent(new CustomEvent("vedoy-language-change", { detail: next }));
    if (messages.length === 1 && messages[0].id === "welcome") {
      setMessages([{ id: "welcome", role: "assistant", content: assistantCopy[next].hello }]);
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
    const user = { id: crypto.randomUUID(), role: "user" as const, content: clean, image: image || undefined };
    const outgoing = [...normalizeChatHistory(messages), user];
    const answerId = crypto.randomUUID();
    setMessages([...outgoing, { id: answerId, role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const visitorKey = "vedi-visitor-id";
      const visitorId = localStorage.getItem(visitorKey) || crypto.randomUUID();
      localStorage.setItem(visitorKey, visitorId);
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-vedi-visitor-id": visitorId },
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
      window.dispatchEvent(new Event("vedi-usage-change"));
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
          <span className="eyebrow"><ShieldCheck size={16} /> {t.eyebrow}</span>
          <h1>{t.title}</h1>
          <p className="lead">{t.lead}</p>
          <a className="hero-cta" href="#chat">{t.try} <ChevronRight size={19} /></a>
          <p className="hero-cta-note">{t.ctaNote}</p>
          <div className="trust">
            {t.trust.map((item) => <span key={item}><Check size={16} /> {item}</span>)}
          </div>
          <div className="hero-art" aria-hidden="true">
            <span className="robot-halo" />
            <Image src="/vedoy-robot-cutout.png" alt="" width={1254} height={1254} priority />
            <span className="float-note"><Star size={16} /> {t.smarter}</span>
          </div>
        </div>

        <section className="chat-card reveal reveal-delay" id="chat" aria-label="Vedøy Assist chat">
          <header className="chat-head">
            <div className="assistant-avatar"><Bot size={23} /></div>
            <div><b>Vedøy Assist</b><p><span className="status" /> {t.ready}</p></div>
            <div className="chat-actions">
              <CreditBadge locale={locale} />
              <button className="reset-button" onClick={resetChat} aria-label={t.reset} title={t.reset}><RefreshCw size={16} /></button>
              <div className="language-switch" aria-label={t.language}>
                <button onClick={() => chooseLanguage("nb")} aria-pressed={locale === "nb"}>NB</button>
                <button onClick={() => chooseLanguage("en")} aria-pressed={locale === "en"}>EN</button>
              </div>
            </div>
          </header>
          <div className="messages" aria-live="polite">
            {messages.map((message, index) => (
              <div key={message.id} className={`bubble ${message.role}`}>
                {message.image && <img className="message-image" src={message.image.dataUrl} alt={message.image.name} />}
                {message.content
                  ? <FormattedMessage text={message.content} />
                  : <span className="typing"><i /><i /><i /><span className="sr-only">{t.thinking}</span></span>}
                {message.role === "assistant" && message.content && (
                  <div className="feedback">
                    <button onClick={() => speak(message.content)} aria-label={t.read}><Speaker size={13} /></button>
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
            {image && <div className="preview"><img src={image.dataUrl} alt={t.attach} /><span>{image.name}</span><button className="icon-button" onClick={() => setImage(null)} aria-label={t.remove}><X size={15} /></button></div>}
            <div className="inputrow">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(event) => onFile(event.target.files?.[0])} />
              <button className="square" onClick={() => fileRef.current?.click()} aria-label={t.attach}><ImagePlus /></button>
              <button className="square" onClick={dictate} aria-label={t.dictate} aria-pressed={listening}><Mic className={listening ? "listening" : ""} /></button>
              <textarea ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); } }} placeholder={t.placeholder} aria-label={t.placeholder} rows={1} />
              <button className="send" onClick={() => send()} disabled={busy || !input.trim()}><Send size={18} /><span>{t.send}</span></button>
            </div>
            <p className="hint"><ShieldCheck size={13} /> {t.safe}</p>
          </div>
        </section>
      </section>

      <a href="#tema" className="scroll-cue" aria-label={t.more}><ArrowDown size={18} /></a>

      <section className="container topics" id="tema">
        <span className="section-kicker">{t.quick}</span>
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
          <span className="section-kicker">{t.journeyKicker}</span>
          <h2 className="section-title">{t.journeyTitle}</h2>
          <p className="section-copy">{t.journeyText}</p>
          <div className="steps">
            {t.steps.map(([title, detail], index) => <div key={title}><span>{index + 1}</span><p><b>{title}</b><small>{detail}</small></p></div>)}
          </div>
        </div>
        <div className="journey-visual"><Image src="/how-it-works.png" alt={t.journeyAlt} width={1536} height={1536} /></div>
      </section>

      <section className="container help-band">
        <div className="human-icon"><MonitorSmartphone size={26} /></div>
        <div><span className="help-label">{t.personal}</span><h2>{t.human}</h2><p>{t.humanText}</p></div>
        <a className="cta" href="/booking">{t.book}<ChevronRight size={18} /></a>
      </section>
    </main>
  );
}
