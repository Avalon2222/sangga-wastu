"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { send } from "@/lib/bus";
import type { Section } from "@/lib/chat/quick";
import { localAnswer } from "@/lib/chat/reply";
import type { Answer } from "@/lib/chat/reply";
import type { Text } from "@/lib/types";
import { useLang } from "./LangProvider";

type Message = Answer & { role: "user" | "assistant" };

const sectionNames: Record<Section, Text> = {
  layanan: { id: "Lihat layanan", en: "See services" },
  proyek: { id: "Lihat proyek", en: "See projects" },
  proses: { id: "Lihat proses", en: "See the process" },
  estimasi: { id: "Buka kalkulator", en: "Open the estimator" },
  pantau: { id: "Buka pantau proyek", en: "Open project tracking" },
  tanya: { id: "Lihat tanya jawab", en: "See the FAQ" },
  kontak: { id: "Buka formulir survei", en: "Open the survey form" },
};

const starters: Text[] = [
  { id: "Rumah 2 lantai 200 m2 di Bandung", en: "2-storey house, 200 m2 in Bandung" },
  { id: "Budget 1,5 miliar dapat rumah seluas apa?", en: "What size house fits a 1.5 billion budget?" },
  { id: "Cek progres SW-2417", en: "Check progress on SW-2417" },
  { id: "Garansinya apa saja?", en: "What does the warranty cover?" },
];

/** Tombol obrolan di pojok kanan bawah. */
export function Chat() {
  const { lang } = useLang();
  const id = lang === "id";
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, busy]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const ask = async (raw: string) => {
    const text = raw.trim().slice(0, 600);
    if (!text || busy) return;
    const turns = [...messages, { role: "user" as const, text }];
    setMessages(turns);
    setDraft("");
    setBusy(true);
    let answer: Message;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang, turns: turns.map((turn) => ({ role: turn.role, text: turn.text })) }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as Answer;
      answer = { role: "assistant", text: data.text, section: data.section, card: data.card };
    } catch {
      // Server tidak terjangkau: jawabannya dihitung langsung di browser.
      answer = { role: "assistant", ...localAnswer(turns, lang) };
    }
    setMessages([...turns, answer]);
    setBusy(false);
  };

  return (
    <div className={`chat${open ? " chat-open" : ""}`}>
      {open ? (
        <div className="chat-panel" role="dialog" aria-label={id ? `Tanya ${site.assistant}` : `Ask ${site.assistant}`}>
          <header>
            <span className="chat-avatar" aria-hidden="true">
              S
            </span>
            <div>
              <b>{site.assistant}</b>
              <small>{id ? "Asisten Sangga Wastu · menjawab dari data di halaman ini" : "Sangga Wastu assistant · answers from the data on this page"}</small>
            </div>
            <button type="button" aria-label={id ? "Tutup obrolan" : "Close chat"} onClick={() => setOpen(false)}>
              ×
            </button>
          </header>
          <div className="chat-log" ref={logRef} aria-live="polite">
            <div className="bubble bubble-bot">
              <p>
                {id
                  ? `Halo, saya ${site.assistant}. Sebutkan jenis bangunan dan luasnya untuk estimasi biaya, tulis kode pantau untuk melihat progres, atau tanyakan apa saja soal layanan kami.`
                  : `Hello, I am ${site.assistant}. Give me a building type and floor area for a cost estimate, type a tracking code to see progress, or ask anything about our services.`}
              </p>
            </div>
            {messages.length === 0 ? (
              <div className="chat-starters">
                {starters.map((starter) => (
                  <button key={starter.id} type="button" onClick={() => ask(starter[lang])}>
                    {starter[lang]}
                  </button>
                ))}
              </div>
            ) : null}
            {messages.map((message, index) => (
              <div key={index} className={`bubble bubble-${message.role === "user" ? "user" : "bot"}`}>
                {message.text.split("\n").map((line, lineIndex) => (
                  <p key={lineIndex}>{line}</p>
                ))}
                {message.card ? (
                  <div className="chat-card">
                    <small>{message.card.title}</small>
                    <strong>{message.card.headline}</strong>
                    {message.card.meter !== undefined ? (
                      <span className="meter">
                        <i style={{ width: `${message.card.meter}%` }} />
                      </span>
                    ) : null}
                    <ul>
                      {message.card.lines.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                    <a
                      className="btn btn-gold btn-small"
                      href={message.card.action.type === "estimate" ? "#estimasi" : "#pantau"}
                      onClick={() => {
                        const action = message.card!.action;
                        if (action.type === "estimate") send("estimate", action.input);
                        else send("track", action.code);
                        setOpen(false);
                      }}
                    >
                      {message.card.action.type === "estimate" ? (id ? "Buka di kalkulator" : "Open in the estimator") : id ? "Buka dasbor lengkap" : "Open the full dashboard"}
                    </a>
                  </div>
                ) : message.section && message.role === "assistant" ? (
                  <a className="chat-link" href={`#${message.section}`} onClick={() => setOpen(false)}>
                    {sectionNames[message.section][lang]} →
                  </a>
                ) : null}
              </div>
            ))}
            {busy ? (
              <div className="bubble bubble-bot bubble-wait" aria-label={id ? "Sedang mengetik" : "Typing"}>
                <i />
                <i />
                <i />
              </div>
            ) : null}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(draft);
            }}
          >
            <input ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={600} placeholder={id ? "Tulis pertanyaan" : "Type a question"} aria-label={id ? "Pertanyaan" : "Question"} enterKeyHint="send" />
            <button type="submit" disabled={busy || !draft.trim()} aria-label={id ? "Kirim" : "Send"}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
              </svg>
            </button>
          </form>
        </div>
      ) : null}
      <button type="button" className="chat-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 4h16v12H9l-5 4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        <span>{open ? (id ? "Tutup" : "Close") : id ? `Tanya ${site.assistant}` : `Ask ${site.assistant}`}</span>
      </button>
    </div>
  );
}
