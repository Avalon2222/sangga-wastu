"use client";

import { useRef } from "react";
import type { FilmSource } from "@/scene/film";
import { span, useScrollFilm } from "@/scene/useScrollFilm";
import { send } from "@/lib/bus";
import type { Text } from "@/lib/types";
import { useLang } from "./LangProvider";

const FLOORS = 12;

type Shot = FilmSource & { ground: number; roof: number };

const SHOTS: { wide: Shot; tall: Shot } = {
  wide: {
    color: "/media/tower-l-2400.webp",
    ink: "/media/tower-l-ink.webp",
    depth: "/media/tower-l-depth.png",
    aspect: 2720 / 1530,
    relief: 1.6,
    dead: 0.08,
    anchor: { u: 0.5, v: 0.5 },
    ground: 0.84,
    roof: 0.115,
  },
  tall: {
    color: "/media/tower-p-1296.webp",
    ink: "/media/tower-p-ink.webp",
    depth: "/media/tower-p-depth.png",
    aspect: 1530 / 2720,
    relief: 1.4,
    dead: 0.08,
    anchor: { u: 0.5, v: 0.5 },
    ground: 0.83,
    roof: 0.155,
  },
};

const copy = {
  eyebrow: { id: "Skala komersial", en: "Commercial scale" },
  title: { id: "Dari rumah tinggal", en: "From private homes" },
  titleEm: { id: "sampai gedung 12 lantai.", en: "to a 12-storey building." },
  body: {
    id: "Menara Arunika di TB Simatupang: 9.600 m² lantai kantor, struktur beton bertulang, fasad kaca berkisi terakota. Scroll untuk melihat gedungnya naik.",
    en: "Menara Arunika on TB Simatupang: 9,600 m² of office floors, a reinforced concrete frame and a glass facade with terracotta fins. Scroll to watch it rise.",
  },
  structure: { id: "Struktur", en: "Structure" },
  facade: { id: "Fasad", en: "Facade" },
  floor: { id: "Lantai", en: "Level" },
  facts: [
    { value: "9.600 m²", valueEn: "9,600 m²", label: { id: "Luas bangunan", en: "Floor area" } },
    { value: "61 minggu", valueEn: "61 weeks", label: { id: "Jadwal kontrak", en: "Contract programme" } },
    { value: "287 hari", valueEn: "287 days", label: { id: "Tanpa kecelakaan kerja", en: "Without a lost-time incident" } },
  ],
  doneTitle: { id: "Topping off di minggu ke-36.", en: "Topped out in week 36." },
  doneBody: {
    id: "Tampilan di atas adalah hasil akhirnya. Di lapangan, pekerjaan fasad dan MEP sedang berjalan, dan progresnya terbuka di dasbor pantau dengan kode SW-2502.",
    en: "The view above is the finished design. On site, facade and MEP works are under way, and progress is open on the tracking dashboard under code SW-2502.",
  },
  track: { id: "Lihat dasbornya", en: "Open the dashboard" },
} satisfies Record<string, Text | unknown>;

/** Adegan scroll kedua: gedung kantor naik lantai demi lantai. */
export function TowerFilm() {
  const { t, lang } = useLang();
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const { ready, failed } = useScrollFilm({
    root: wrap,
    canvas,
    shots: SHOTS,
    frame: ({ p, shot }) => {
      const root = wrap.current!;
      const frontA = span(p, 0.04, 0.56) * 1.03;
      const frontB = span(p, 0.3, 0.84) * 1.03;
      // Lantai dihitung dari posisi garis level di antara tanah dan puncak gedung.
      const level = (front: number) => {
        const ground = 1 - shot.ground;
        const top = 1 - shot.roof;
        return Math.min(FLOORS, Math.max(0, Math.floor(((front - ground) / (top - ground)) * FLOORS + 0.0001)));
      };
      const write = (name: string, value: string) => {
        const node = root.querySelector<HTMLElement>(`[data-tower=${name}]`);
        if (node && node.textContent !== value) node.textContent = value;
      };
      const a = level(frontA);
      const b = level(frontB);
      write("structure", String(a).padStart(2, "0"));
      write("facade", String(b).padStart(2, "0"));
      const barA = root.querySelector<HTMLElement>("[data-tower=bar-a]");
      const barB = root.querySelector<HTMLElement>("[data-tower=bar-b]");
      if (barA) barA.style.transform = `scaleY(${a / FLOORS})`;
      if (barB) barB.style.transform = `scaleY(${b / FLOORS})`;
      return { sketch: 1, frontA, frontB, dolly: span(p, 0, 1) * 0.045, open: 0, through: 0, inside: 0 };
    },
  });

  return (
    <section className="film tower" ref={wrap} id="komersial" aria-label={`${t(copy.title)} ${t(copy.titleEm)}`}>
      <div className={`film-stage${ready ? " is-ready" : ""}${failed ? " is-flat is-flat-tower" : ""}`}>
        <canvas ref={canvas} className="film-canvas" aria-hidden="true" />
        <div className="film-shade tower-shade" aria-hidden="true" />

        <div className="film-safe">
          <div className="tower-copy" data-band="-1,-0.5,0.8,0.86">
            <p className="eyebrow">{t(copy.eyebrow)}</p>
            <h2>
              {t(copy.title)} <em>{t(copy.titleEm)}</em>
            </h2>
            <p className="tower-body">{t(copy.body)}</p>
            <dl className="tower-facts">
              {copy.facts.map((fact) => (
                <div key={fact.value}>
                  <dt>{t(fact.label)}</dt>
                  <dd>{lang === "id" ? fact.value : fact.valueEn}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="tower-gauge" data-band="0.02,0.06,0.86,0.9" aria-hidden="true">
            <div className="tower-count">
              <span className="mono">{t(copy.structure)}</span>
              <b>
                <i data-tower="structure">00</i>
                <small>/{FLOORS}</small>
              </b>
              <span className="tower-rail">
                <u data-tower="bar-a" />
              </span>
            </div>
            <div className="tower-count tower-count-gold">
              <span className="mono">{t(copy.facade)}</span>
              <b>
                <i data-tower="facade">00</i>
                <small>/{FLOORS}</small>
              </b>
              <span className="tower-rail">
                <u data-tower="bar-b" />
              </span>
            </div>
          </div>

          <div className="film-inside tower-done" data-band="0.86,0.9,2,3">
            <p className="mono">Menara Arunika · {t(copy.floor)} 12</p>
            <h2>{t(copy.doneTitle)}</h2>
            <p>{t(copy.doneBody)}</p>
            <a className="btn btn-gold" href="#pantau" onClick={() => send("track", "SW-2502")}>
              {t(copy.track)}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
