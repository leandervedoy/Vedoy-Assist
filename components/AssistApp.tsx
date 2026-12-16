"use client";

import Link from "next/link";
import { assistGuides } from "@/lib/assistGuides";
import { CreditBadge } from "@/components/CreditBadge";
import { normalizeChatHistory, type StoredChatMessage } from "@/lib/chatHistory";
import {
  ArrowLeft, Bot, ChevronRight, ImagePlus, Mic, RefreshCw, Send, ShieldCheck,
  Smartphone, Speaker, ThumbsDown, ThumbsUp, UserRound, Wifi, X,
} from "lucide-react";
import { Fragment, type ReactNode, useEffect, useRef, useState } from "react";

type Message = StoredChatMessage;

const assistantCopy = {
  nb: {
    title: "Hva trenger du hjelp med?", ask: "Spør Vedi gratis", human: "Få hjelp av en person",
    back: "Tilbake", assistant: "KI-assistent", privacy: "Personvern", dataNotice: "Meldinger og vedlegg sendes til OpenAI.", guides: "Korte guider", readGuide: "Les guiden",
    hello: "Hei! Jeg er Vedi, en KI-assistent. Jeg kan gjøre feil, så dobbeltsjekk viktige råd. Hva trenger du hjelp med?",
    placeholder: "Skriv hva du trenger hjelp med …", thinking: "Jeg tenker …", send: "Send",
    worked: "Det virket", failed: "Virket ikke", reset: "Start ny samtale", read: "Les svaret høyt",
    attach: "Legg ved skjermbilde", dictate: "Dikter melding", remove: "Fjern bilde",
    safe: "Del aldri passord, BankID-koder eller kortinformasjon.",
    unavailable: "Vedi er midlertidig utilgjengelig. Prøv igjen senere, eller få hjelp av en person.",
  },
  en: {
    title: "What do you need help with?", ask: "Ask Vedi for free", human: "Get help from a person",
    back: "Back", assistant: "AI assistant", privacy: "Privacy", dataNotice: "Messages and attachments are sent to OpenAI.", guides: "Quick guides", readGuide: "Read the guide",
    hello: "Hi! I’m Vedi, an AI assistant. I can make mistakes, so double-check important advice. What do you need help with?",
    placeholder: "Describe what you need help with …", thinking: "I’m thinking …", send: "Send",
    worked: "It worked", failed: "Did not work", reset: "Start a new conversation", read: "Read the answer aloud",
    attach: "Attach screenshot", dictate: "Dictate message", remove: "Remove image",
    safe: "Never share passwords, BankID codes or card information.",
    unavailable: "Vedi is temporarily unavailable. Try again later, or get help from a person.",
  },
};

const guideIcons = [Wifi, Smartphone, ShieldCheck];
const mobileChat = "(max-width: 680px), (max-width: 980px) and (pointer: coarse)";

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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const askRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const lastQuestion = [...messages].reverse().find((message) => message.role === "user")?.content ?? "";
  const relevantGuide = assistGuides.find((guide) => guide.matches.test(input || lastQuestion));

  useEffect(() => {
    const savedLocale = localStorage.getItem("vedoy-locale") === "en" ? "en" : "nb";
    setLocale(savedLocale);
    document.documentElement.lang = savedLocale === "nb" ? "nb" : "en";
    const saved = localStorage.getItem("vedoy-chat");
    let history: Message[] = [];
    try { history = saved ? normalizeChatHistory(JSON.parse(saved)) : []; } catch { localStorage.removeItem("vedoy-chat"); }
    setMessages(history.some((message) => message.id !== "welcome") ? history : [{ id: "welcome", role: "assistant", content: assistantCopy[savedLocale].hello }]);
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
  }, [messages]);

  useEffect(() => {
    const openFromHash = () => {
      if (location.hash === "#chat") setChatOpen(true);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const screen = window.matchMedia(mobileChat);
    const viewport = window.visualViewport;

    function fitViewport() {
      if (!dialog || !viewport) return;
      dialog.style.setProperty("--chat-top", viewport.offsetTop + "px");
      dialog.style.setProperty("--chat-height", viewport.height + "px");
    }

    function syncDialog() {
      if (!dialog) return;
      document.documentElement.classList.toggle("vedi-modal-open", screen.matches && chatOpen);
      if (screen.matches) {
        if (dialog.open && !dialog.matches(":modal")) dialog.close();
        if (chatOpen && !dialog.open) {
          fitViewport();
          dialog.showModal();
          backRef.current?.focus({ preventScroll: true });
        }
        if (!chatOpen && dialog.open) dialog.close();
      } else {
        if (dialog.matches(":modal")) dialog.close();
        if (!dialog.open) dialog.setAttribute("open", "");
      }
    }

    syncDialog();
    screen.addEventListener("change", syncDialog);
    viewport?.addEventListener("resize", fitViewport);
    viewport?.addEventListener("scroll", fitViewport);
    return () => {
      document.documentElement.classList.remove("vedi-modal-open");
      screen.removeEventListener("change", syncDialog);
      viewport?.removeEventListener("resize", fitViewport);
      viewport?.removeEventListener("scroll", fitViewport);
    };
  }, [chatOpen]);

  useEffect(() => {
    const log = messagesRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, chatOpen]);

  function openChat(button: HTMLButtonElement, question?: string) {
    openerRef.current = button;
    if (question !== undefined) setInput(question);
    setChatOpen(true);
    if (!window.matchMedia(mobileChat).matches) inputRef.current?.focus();
  }

  function closeChat(guideId?: string) {
    if (dialogRef.current?.matches(":modal")) dialogRef.current.close();
    setChatOpen(false);
    if (location.hash === "#chat") history.replaceState(history.state, "", location.pathname + location.search);
    const target = guideId ? document.getElementById(guideId) : openerRef.current ?? askRef.current;
    target?.focus({ preventScroll: true });
    if (guideId) target?.scrollIntoView();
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
    let requestError: string | null = null;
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
        const error = await response.json().catch(() => null);
        requestError = typeof error?.error === "string" && error.error.trim() ? error.error : t.unavailable;
        throw new Error("Chat request failed");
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
    } catch {
      setMessages([...outgoing, { id: answerId, role: "assistant", content: requestError || t.unavailable }]);
    } finally {
      setBusy(false);
      if (dialogRef.current?.open) inputRef.current?.focus();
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
      <section className="container hero assist-hero" aria-labelledby="assist-title">
        <div className="hero-copy">
          <h1 id="assist-title">{t.title}</h1>
          <div className="assist-choices">
            <button ref={askRef} className="hero-cta" onClick={(event) => openChat(event.currentTarget)}><Bot size={20} /> {t.ask}</button>
            <Link className="hero-cta assist-person" href="/booking"><UserRound size={20} /> {t.human}</Link>
          </div>
          <ul className="assist-shortcuts">
            {assistGuides.map((guide, index) => {
              const Icon = guideIcons[index];
              return (
                <li key={guide.id}>
                  <button className="topic" onClick={(event) => openChat(event.currentTarget, guide[locale].question)}>
                    <span className="topic-icon"><Icon /></span>
                    <b>{guide[locale].question}</b>
                    <ChevronRight className="topic-arrow" size={18} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <dialog ref={dialogRef} className="chat-card" id="chat" aria-labelledby="vedi-title" onCancel={(event) => { event.preventDefault(); closeChat(); }}>
          <header className="chat-head">
            <button ref={backRef} className="chat-back reset-button" onClick={() => closeChat()} aria-label={t.back} title={t.back}><ArrowLeft size={20} /></button>
            <div className="assistant-avatar"><Bot size={23} /></div>
            <div><b id="vedi-title">Vedi</b><p>{t.assistant}</p></div>
            <div className="chat-actions">
              <CreditBadge locale={locale} />
              <button className="reset-button" onClick={resetChat} aria-label={t.reset} title={t.reset}><RefreshCw size={16} /></button>
            </div>
          </header>
          <div className="chat-help">
            <Link href="/booking">{t.human} <ChevronRight size={15} /></Link>
            {relevantGuide && <a href={"#" + relevantGuide.id} onClick={(event) => { event.preventDefault(); closeChat(relevantGuide.id); }}>{t.readGuide} <ChevronRight size={15} /></a>}
          </div>
          <div ref={messagesRef} className="messages" role="log" aria-live="polite">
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
          </div>
          <div className="composer">
            {image && <div className="preview"><img src={image.dataUrl} alt={t.attach} /><span>{image.name}</span><button className="icon-button" onClick={() => setImage(null)} aria-label={t.remove}><X size={15} /></button></div>}
            <div className="inputrow">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(event) => onFile(event.target.files?.[0])} />
              <button className="square" onClick={() => fileRef.current?.click()} aria-label={t.attach}><ImagePlus /></button>
              <button className="square" onClick={dictate} aria-label={t.dictate} aria-pressed={listening}><Mic className={listening ? "listening" : ""} /></button>
              <textarea ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(); } }} placeholder={t.placeholder} aria-label={t.placeholder} rows={1} />
              <button className="send" aria-label={t.send} onClick={() => send()} disabled={busy || !input.trim()}><Send size={18} /><span>{t.send}</span></button>
            </div>
            <p className="hint"><ShieldCheck size={13} aria-hidden="true" /> {t.safe}</p>
            <p className="hint chat-data-notice">{t.dataNotice} <Link href="/privacy">{t.privacy}</Link></p>
          </div>
        </dialog>
      </section>

      <section className="container assist-guides" id="tema" aria-labelledby="assist-guides-title">
        <h2 id="assist-guides-title" className="section-title">{t.guides}</h2>
        <div className="assist-guide-grid">
          {assistGuides.map((guide) => (
            <article key={guide.id} id={guide.id} tabIndex={-1}>
              <h3>{guide[locale].question}</h3>
              <ol>{guide[locale].steps.map((step) => <li key={step}>{step}</li>)}</ol>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
