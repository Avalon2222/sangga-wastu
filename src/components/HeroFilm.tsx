"use client";

import { useRef } from "react";
import type { FilmSource } from "@/scene/film";
import { clamp01, smooth, span, useScrollFilm } from "@/scene/useScrollFilm";
import type { Text } from "@/lib/types";
import { useLang } from "./LangProvider";

type Shot = FilmSource & {
  /** Posisi tanah dan puncak atap pada foto (v dari atas), untuk label elevasi. */
  ground: number;
  roof: number;
  metres: number;
};

const interior = { color: "/media/interior-2400.webp", depth: "/media/interior-depth.png", aspect: 1.5 };

const SHOTS: Record<"wide" | "tall", Shot> = {
  wide: {
    color: "/media/hero-l-2400.webp",
    ink: "/media/hero-l-ink.webp",
    depth: "/media/hero-l-depth.png",
    aspect: 2720 / 1530,
    relief: 2.5,
    floor: { v: 0.654, horizon: 0.566 },
    anchor: { u: 0.5, v: 0.56 },
    door: { u0: 0.4713, v0: 0.4706, u1: 0.529, v1: 0.651, leaves: [{ from: 0, to: 1, hinge: 0.2 }] },
    interior,
    ground: 0.654,
    roof: 0.171,
    metres: 7.8,
  },
  tall: {
    color: "/media/hero-p-1296.webp",
    ink: "/media/hero-p-ink.webp",
    depth: "/media/hero-p-depth.png",
    aspect: 1530 / 2720,
    relief: 2.2,
    floor: { v: 0.662, horizon: 0.599 },
    anchor: { u: 0.5, v: 0.58 },
    door: {
      u0: 0.4157,
      v0: 0.4982,
      u1: 0.5843,
      v1: 0.6574,
      leaves: [
        { from: 0, to: 0.5, hinge: 0 },
        { from: 0.5, to: 1, hinge: 1 },
      ],
    },
    interior,
    ground: 0.66,
    roof: 0.237,
    metres: 7.8,
  },
};

const copy = {
  eyebrow: { id: "Kontraktor design & build · Sejak 2011", en: "Design & build contractor · Since 2011" },
  titleA: { id: "Dari gambar kerja", en: "From working drawings" },
  titleB: { id: "sampai serah terima kunci.", en: "to the keys in your hand." },
  lead: {
    id: "Satu tim untuk desain, struktur, interior, dan perizinan. Biaya dan jadwal terbuka sejak hari pertama.",
    en: "One team for design, structure, interiors and permits. Costs and schedule are open from day one.",
  },
  estimate: { id: "Hitung estimasi biaya", en: "Estimate your cost" },
  projects: { id: "Lihat proyek", en: "See projects" },
  hint: { id: "Scroll untuk mulai membangun", en: "Scroll to start building" },
  progress: { id: "Progres fisik", en: "Physical progress" },
  week: { id: "Minggu", en: "Week" },
  enter: { id: "Silakan masuk.", en: "Come on in." },
  doneTitle: { id: "Selesai. Sesuai gambar.", en: "Done. Built as drawn." },
  doneBody: { id: "Rumah tinggal 2 lantai · 420 m² · 38 minggu", en: "Two-storey residence · 420 m² · 38 weeks" },
  insideTitle: { id: "Interior dikerjakan tim yang sama.", en: "Interiors by the same team." },
  insideBody: {
    id: "Dari kusen sampai lampu gantung: satu kontrak, satu penanggung jawab.",
    en: "From door frames to pendant lights: one contract, one team accountable.",
  },
  services: { id: "Lihat layanan", en: "See services" },
  skip: { id: "Lewati animasi", en: "Skip the animation" },
} satisfies Record<string, Text>;

const stages: { name: Text; title: Text; body: Text }[] = [
  {
    name: { id: "Gambar kerja", en: "Working drawings" },
    title: { id: "Semua mulai dari gambar.", en: "It all starts on paper." },
    body: {
      id: "Gambar kerja, RAB, dan jadwal disepakati dulu. Tidak ada pekerjaan yang jalan tanpa angka yang jelas.",
      en: "Drawings, the bill of quantities and the schedule are agreed first. No work starts without clear numbers.",
    },
  },
  {
    name: { id: "Struktur", en: "Structure" },
    title: { id: "Struktur naik lantai demi lantai.", en: "The structure rises floor by floor." },
    body: {
      id: "Mutu beton diuji di setiap pengecoran, dan progres dilaporkan tiap minggu lengkap dengan foto.",
      en: "Concrete is tested at every pour, and progress is reported weekly with photos.",
    },
  },
  {
    name: { id: "Finishing", en: "Finishing" },
    title: { id: "Finishing sesuai spesifikasi.", en: "Finishes exactly as specified." },
    body: {
      id: "Material yang terpasang sama dengan yang tertulis di kontrak. Pengganti hanya boleh atas persetujuan Anda.",
      en: "What gets installed is what the contract says. Substitutes only with your approval.",
    },
  },
  {
    name: { id: "Serah terima", en: "Handover" },
    title: { id: "Selesai. Sesuai gambar.", en: "Done. Built as drawn." },
    body: { id: "", en: "" },
  },
];

export function HeroFilm() {
  const { t, lang } = useLang();
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const langRef = useRef(lang);
  langRef.current = lang;
  const fronts = useRef({ a: 0, b: 0, dolly: 0 });

  const { ready, failed } = useScrollFilm({
    root: wrap,
    canvas,
    shots: SHOTS,
    frame: ({ p, now, born, reduced }) => {
      const root = wrap.current!;
      const intro = reduced || !born ? 1 : clamp01((now - born) / 2400);
      const sketch = Math.max(smooth(intro), span(p, 0.0, 0.03));
      const frontA = span(p, 0.035, 0.3) * 1.03;
      const frontB = span(p, 0.13, 0.405) * 1.03;
      const dolly = span(p, 0.47, 0.86);
      fronts.current = { a: frontA, b: frontB, dolly };

      const stage = p < 0.14 ? 0 : p < 0.275 ? 1 : p < 0.405 ? 2 : 3;
      const percent = Math.round(Math.min(1, frontB / 1.03) * 100);
      const week = Math.max(1, Math.round(span(p, 0.035, 0.405) * 38));
      const speak = langRef.current;
      const label = root.querySelector<HTMLElement>("[data-hud=stage]");
      if (label && label.dataset.shown !== `${stage}${speak}`) {
        label.dataset.shown = `${stage}${speak}`;
        label.textContent = `0${stage + 1} / ${stages[stage]!.name[speak]}`;
        root.querySelectorAll<HTMLElement>("[data-step]").forEach((step, index) => step.classList.toggle("is-on", index === stage));
      }
      const write = (name: string, value: string) => {
        const node = root.querySelector<HTMLElement>(`[data-hud=${name}]`);
        if (node && node.textContent !== value) node.textContent = value;
      };
      write("percent", `${percent}%`);
      write("week", `${week}/38`);
      const bar = root.querySelector<HTMLElement>("[data-hud=bar]");
      if (bar) bar.style.transform = `scaleX(${percent / 100})`;

      return { sketch, frontA, frontB, dolly, open: span(p, 0.54, 0.685), through: span(p, 0.845, 0.9), inside: span(p, 0.88, 1) };
    },
    after: ({ film, shot }) => {
      const root = wrap.current!;
      const place = (name: string, front: number) => {
        const node = root.querySelector<HTMLElement>(`[data-hud=${name}]`);
        if (!node) return;
        const live = front > 0.004 && front < 0.999 && fronts.current.dolly === 0;
        node.style.opacity = live ? "1" : "0";
        if (!live) return;
        const { y } = film.project(0.5, 1 - front);
        const ground = 1 - shot.ground;
        const metres = ((front - ground) / (1 - shot.roof - ground)) * shot.metres;
        node.style.transform = `translate3d(0, ${Math.round(y)}px, 0)`;
        node.textContent = `EL ${metres >= 0 ? "+" : "−"}${Math.abs(metres).toFixed(2)} m`;
      };
      place("level-a", fronts.current.a);
      place("level-b", fronts.current.b);
    },
  });

  return (
    <section className="film" ref={wrap} id="beranda" aria-label={`${t(copy.titleA)} ${t(copy.titleB)}`}>
      <div className={`film-stage${ready ? " is-ready" : ""}${failed ? " is-flat" : ""}`}>
        <canvas ref={canvas} className="film-canvas" aria-hidden="true" />
        <div className="film-shade" aria-hidden="true" />

        <div className="film-safe">
          <div className="film-veil" data-band="-1,-0.5,0.035,0.085" aria-hidden="true" />
          <div className="film-title" data-band="-1,-0.5,0.035,0.085">
            <p className="eyebrow">{t(copy.eyebrow)}</p>
            <h1>
              {t(copy.titleA)} <em>{t(copy.titleB)}</em>
            </h1>
            <p className="film-lead">{t(copy.lead)}</p>
            <div className="film-actions">
              <a className="btn btn-gold" href="#estimasi">
                {t(copy.estimate)}
              </a>
              <a className="btn btn-ghost" href="#proyek">
                {t(copy.projects)}
              </a>
            </div>
          </div>

          <div className="film-hint" data-band="-1,-0.5,0.012,0.04" aria-hidden="true">
            <span className="film-hint-line" />
            {t(copy.hint)}
          </div>

          {stages.slice(0, 3).map((stage, index) => {
            const from = [0.045, 0.15, 0.285][index]!;
            const to = [0.13, 0.265, 0.385][index]!;
            return (
              <div className="film-note" key={stage.name.id} data-band={`${from},${from + 0.03},${to},${to + 0.025}`}>
                <p className="mono">
                  0{index + 1} / {t(stage.name)}
                </p>
                <h2>{t(stage.title)}</h2>
                <p>{t(stage.body)}</p>
              </div>
            );
          })}

          <div className="film-done" data-band="0.405,0.43,0.475,0.5">
            <p className="mono">04 / {t(stages[3]!.name)}</p>
            <h2>{t(copy.doneTitle)}</h2>
            <p>{t(copy.doneBody)}</p>
          </div>

          <div className="film-enter" data-band="0.5,0.525,0.585,0.615">
            <h2>{t(copy.enter)}</h2>
          </div>

          <div className="film-inside" data-band="0.9,0.94,2,3">
            <p className="mono">05 / Interior</p>
            <h2>{t(copy.insideTitle)}</h2>
            <p>{t(copy.insideBody)}</p>
            <a className="btn btn-gold" href="#layanan">
              {t(copy.services)}
            </a>
          </div>

          <div className="film-hud" data-band="0.035,0.06,0.44,0.47" aria-hidden="true">
            <ol className="film-steps">
              {stages.map((stage, index) => (
                <li key={stage.name.id} data-step={index}>
                  <span>0{index + 1}</span>
                  {t(stage.name)}
                </li>
              ))}
            </ol>
            <div className="film-meter">
              <div className="film-meter-row">
                <span data-hud="stage">01 / {t(stages[0]!.name)}</span>
                <span>
                  {t(copy.week)} <b data-hud="week">1/38</b>
                </span>
                <span>
                  {t(copy.progress)} <b data-hud="percent">0%</b>
                </span>
              </div>
              <div className="film-bar">
                <i data-hud="bar" />
              </div>
            </div>
          </div>
        </div>

        <span className="film-level film-level-a" data-hud="level-a" aria-hidden="true" />
        <span className="film-level film-level-b" data-hud="level-b" aria-hidden="true" />
      </div>
      <a className="film-skip" href="#layanan">
        {t(copy.skip)}
      </a>
    </section>
  );
}
