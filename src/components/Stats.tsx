"use client";

import { useEffect, useRef, useState } from "react";
import { stats } from "@/data/projects";
import { site } from "@/data/site";
import { useLang } from "./LangProvider";

function Count({ to, lang }: { to: number; lang: "id" | "en" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(to);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        watcher.disconnect();
        const began = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - began) / 1400);
          setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
          if (t < 1) raf = requestAnimationFrame(step);
        };
        setValue(0);
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    watcher.observe(node);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return <span ref={ref}>{value.toLocaleString(lang === "id" ? "id-ID" : "en-US")}</span>;
}

/** Angka ringkas perusahaan, tepat setelah adegan pembuka. */
export function Stats() {
  const { t, lang } = useLang();
  return (
    <section className="stats" aria-label={lang === "id" ? "Sangga Wastu dalam angka" : "Sangga Wastu in numbers"}>
      <div className="wrap">
        {!site.official ? (
          <p className="concept-note">
            <span className="mono">{lang === "id" ? "Proyek konsep" : "Concept project"}</span>
            <span>
              {lang === "id" ? "Situs demo buatan " : "A demo site by "}
              <a href={site.studio.url} target="_blank" rel="noopener">
                {site.studio.name}
              </a>
              {lang === "id" ? ". Perusahaan dan angkanya data contoh, fiturnya berfungsi sungguhan." : ". The company and figures are sample data; the features really work."}
            </span>
          </p>
        ) : null}
        <dl className="stats-grid">
          {stats.map((stat) => (
            <div key={stat.label.id} data-reveal>
              <dd>
                <Count to={stat.value} lang={lang} />
                <small>{lang === "en" && "suffixEn" in stat ? stat.suffixEn : stat.suffix}</small>
              </dd>
              <dt>
                {t(stat.label)}
                <span>{t(stat.note)}</span>
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
