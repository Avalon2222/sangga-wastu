"use client";

import { faqs, testimonials } from "@/data/content";
import { useLang } from "./LangProvider";

/** Kata pemilik proyek, lalu tanya jawab yang paling sering muncul. */
export function Voices() {
  const { t, lang } = useLang();
  const id = lang === "id";
  return (
    <section className="sec sec-paper" id="tanya">
      <div className="wrap">
        <ul className="quotes">
          {testimonials.map((item) => (
            <li key={item.name} data-reveal>
              <blockquote>{t(item.quote)}</blockquote>
              <p>
                <b>{item.name}</b>
                <span>{t(item.role)}</span>
              </p>
            </li>
          ))}
        </ul>

        <div className="faq">
          <header className="sec-head" data-reveal>
            <p className="eyebrow">{id ? "Tanya jawab" : "FAQ"}</p>
            <h2>
              {id ? "Yang paling sering" : "What people"} <em>{id ? "ditanyakan." : "ask most."}</em>
            </h2>
            <p>{id ? "Belum terjawab? Tanyakan ke Saka lewat tombol obrolan di pojok kanan bawah." : "Not covered here? Ask Saka with the chat button in the bottom right corner."}</p>
          </header>
          <div className="faq-list" data-reveal>
            {faqs.map((item, index) => (
              <details key={item.id} name="faq" open={index === 0}>
                <summary>
                  <span className="mono">0{index + 1}</span>
                  {t(item.q)}
                  <i aria-hidden="true" />
                </summary>
                <p>{t(item.a)}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
