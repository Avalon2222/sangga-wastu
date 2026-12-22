"use client";

import { promises, steps } from "@/data/content";
import { useLang } from "./LangProvider";

/** Enam tahap kerja dan tiga janji yang tertulis di kontrak. */
export function Process() {
  const { t, lang } = useLang();
  const id = lang === "id";
  return (
    <section className="sec sec-ink" id="proses">
      <div className="wrap">
        <header className="sec-head sec-head-row" data-reveal>
          <div>
            <p className="eyebrow">{id ? "Proses" : "Process"}</p>
            <h2>
              {id ? "Enam tahap," : "Six stages,"} <em>{id ? "tanpa kejutan." : "no surprises."}</em>
            </h2>
          </div>
          <p>{id ? "Setiap tahap punya hasil yang bisa Anda pegang. Tahap berikutnya baru dimulai setelah hasil sebelumnya Anda setujui." : "Every stage ends with something you can hold. The next one starts only once you have approved the last."}</p>
        </header>

        <ol className="steps">
          {steps.map((step, index) => (
            <li key={step.name.id} data-reveal style={{ transitionDelay: `${index * 60}ms` }}>
              <span className="steps-dot" aria-hidden="true" />
              <p className="mono">
                0{index + 1} · {t(step.time)}
              </p>
              <h3>{t(step.name)}</h3>
              <p>{t(step.body)}</p>
              <p className="steps-out">
                <span>{id ? "Hasil" : "Output"}</span>
                {t(step.output)}
              </p>
            </li>
          ))}
        </ol>

        <ul className="promises">
          {promises.map((item) => (
            <li key={item.title.id} data-reveal>
              <h3>{t(item.title)}</h3>
              <p>{t(item.body)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
