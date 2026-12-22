"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useLang } from "./LangProvider";

/** Geser pembatas untuk membandingkan gambar kerja dengan bangunan yang sudah jadi. */
export function Compare() {
  const { lang } = useLang();
  const id = lang === "id";
  const [split, setSplit] = useState(62);
  const [touched, setTouched] = useState(false);
  const frame = useRef<HTMLDivElement>(null);

  // Saat pertama terlihat, pembatas bergeser sendiri sebagai petunjuk bahwa bagian ini bisa digeser.
  useEffect(() => {
    const node = frame.current;
    if (!node || touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        watcher.disconnect();
        const began = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - began) / 1800);
          const eased = 1 - Math.pow(1 - t, 3);
          setSplit(62 - 24 * Math.sin(eased * Math.PI));
          if (t < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.55 },
    );
    watcher.observe(node);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [touched]);

  return (
    <section className="sec sec-ink compare-sec" id="sebelum-sesudah">
      <div className="wrap compare-grid">
        <header className="sec-head" data-reveal>
          <p className="eyebrow">{id ? "Gambar kerja ↔ hasil jadi" : "Drawing ↔ result"}</p>
          <h2>
            {id ? "Yang digambar," : "What we draw"} <em>{id ? "itu yang dibangun." : "is what we build."}</em>
          </h2>
          <p>
            {id
              ? "Rumah Tebet: rumah 1980-an di lahan 7 × 15 m, ditambah satu lantai dalam 16 minggu. Geser pembatasnya untuk membandingkan gambar dengan hasil akhirnya."
              : "Rumah Tebet: a 1980s house on a 7 × 15 m plot, given an extra storey in 16 weeks. Drag the divider to compare the drawing with the finished house."}
          </p>
          <dl className="compare-facts">
            <div>
              <dt>{id ? "Luas dikerjakan" : "Area worked on"}</dt>
              <dd>185 m²</dd>
            </div>
            <div>
              <dt>{id ? "Durasi" : "Duration"}</dt>
              <dd>{id ? "16 minggu" : "16 weeks"}</dd>
            </div>
            <div>
              <dt>{id ? "Selisih dari RAB" : "Variance from budget"}</dt>
              <dd>0%</dd>
            </div>
          </dl>
        </header>

        <div className="compare" ref={frame} style={{ "--split": `${split}%` } as CSSProperties} data-reveal>
          <img className="compare-after" src="/media/reno-after-1600.webp" alt={id ? "Rumah dua lantai hasil renovasi" : "The renovated two-storey house"} loading="lazy" decoding="async" width={1600} height={1067} />
          <div className="compare-before" aria-hidden="true">
            <img src="/media/reno-after-ink.webp" alt="" loading="lazy" decoding="async" width={1600} height={1067} />
          </div>
          <span className="compare-tag compare-tag-a mono" aria-hidden="true">
            {id ? "Gambar kerja" : "Working drawing"}
          </span>
          <span className="compare-tag compare-tag-b mono" aria-hidden="true">
            {id ? "Hasil jadi" : "As built"}
          </span>
          <span className="compare-line" aria-hidden="true">
            <i />
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={split}
            aria-label={id ? "Posisi pembatas antara gambar kerja dan hasil jadi" : "Divider between the drawing and the finished building"}
            onChange={(event) => {
              setTouched(true);
              setSplit(Number(event.target.value));
            }}
          />
        </div>
      </div>
    </section>
  );
}
