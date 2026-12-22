"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { addons, estimate, fromQuery, gradeInfo, grades, kindInfo, kinds, normalize, regions, toQuery } from "@/lib/estimate";
import type { AddonId, EstimateInput, Kind } from "@/lib/estimate";
import { listen, send } from "@/lib/bus";
import { monthsLabel, number, rupiahShort, weeksLabel } from "@/lib/format";
import { useLang } from "./LangProvider";

const START: EstimateInput = { kind: "rumah", area: 200, floors: 2, grade: "menengah", region: "jabodetabek", addons: [] };

/** Luas dipetakan secara logaritmik supaya rumah kecil dan gedung besar sama-sama mudah diatur. */
const toSlider = (area: number, min: number, max: number) => Math.round((Math.log(area / min) / Math.log(max / min)) * 1000);
function fromSlider(value: number, min: number, max: number): number {
  const raw = min * Math.pow(max / min, value / 1000);
  const step = raw < 300 ? 5 : raw < 1000 ? 10 : raw < 5000 ? 50 : 100;
  return Math.min(max, Math.max(min, Math.round(raw / step) * step));
}

/** Tangga satu warna dari terang ke gelap, sesuai urutan tahap pekerjaan. */
const RAMP = ["#f6d591", "#e9b65c", "#c9953f", "#a0742c", "#78561f"];
const INK_ON = ["#0b0b0b", "#0b0b0b", "#0b0b0b", "#0b0b0b", "#ffffff"];

export function Estimator() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [input, setInput] = useState<EstimateInput>(START);
  const [areaText, setAreaText] = useState(String(START.area));
  const [copied, setCopied] = useState(false);
  const [tip, setTip] = useState<number | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const apply = (patch: Partial<EstimateInput>) => {
    setInput((current) => {
      const next = normalize({ ...current, ...patch });
      setAreaText(String(next.area));
      return next;
    });
  };

  useEffect(() => {
    const fromUrl = fromQuery(new URLSearchParams(window.location.search));
    if (fromUrl) apply(fromUrl);
    return listen("estimate", (detail) => apply(detail));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const info = kindInfo[input.kind];
  const result = useMemo(() => estimate(input), [input]);
  const allowedAddons = addons.filter((addon) => (addon.for as readonly Kind[]).includes(input.kind));

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}?${toQuery(input)}#estimasi`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt(id ? "Salin tautan ini" : "Copy this link", url);
    }
  };

  const summary = `${info.name[lang]} ${number(input.area, lang)} m²${info.maxFloors > 1 ? `, ${input.floors} ${id ? "lantai" : "storeys"}` : ""}, ${gradeInfo[input.grade].name[lang].toLowerCase()}, ${regions.find((region) => region.id === input.region)!.name[lang]}`;

  return (
    <section className="sec sec-paper" id="estimasi">
      <div className="wrap">
        <header className="sec-head sec-head-row" data-reveal>
          <div>
            <p className="eyebrow">{id ? "Estimasi biaya" : "Cost estimate"}</p>
            <h2>
              {id ? "Hitung dulu," : "Run the numbers"} <em>{id ? "baru putuskan." : "before you decide."}</em>
            </h2>
          </div>
          <p>{id ? "Atur jenis bangunan, luas, dan spesifikasinya. Rentang biaya, durasi, dan jadwal termin langsung menyesuaikan." : "Set the building type, floor area and specification. The cost range, duration and payment schedule update as you go."}</p>
        </header>

        <div className="est" data-reveal>
          <form className="est-form" onSubmit={(event) => event.preventDefault()}>
            <fieldset>
              <legend>{id ? "Jenis pekerjaan" : "Type of work"}</legend>
              <div className="est-kinds">
                {kinds.map((kind) => (
                  <label key={kind} className={input.kind === kind ? "is-on" : ""}>
                    <input type="radio" name="kind" value={kind} checked={input.kind === kind} onChange={() => apply({ kind })} />
                    <b>{t(kindInfo[kind].name)}</b>
                    <small>{t(kindInfo[kind].hint)}</small>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="est-row">
              <fieldset className="est-area">
                <legend>{input.kind === "renovasi" || input.kind === "interior" ? (id ? "Luas yang dikerjakan" : "Area to be worked on") : id ? "Luas bangunan" : "Floor area"}</legend>
                <div className="est-area-top">
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label={id ? "Luas dalam meter persegi" : "Area in square metres"}
                    value={areaText}
                    onChange={(event) => {
                      const text = event.target.value.replace(/[^\d]/g, "").slice(0, 5);
                      setAreaText(text);
                      const value = Number(text);
                      if (value >= info.minArea && value <= info.maxArea) setInput((current) => normalize({ ...current, area: value }));
                    }}
                    onBlur={() => apply({ area: Number(areaText) || input.area })}
                  />
                  <span>m²</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  value={toSlider(input.area, info.minArea, info.maxArea)}
                  aria-label={id ? "Geser untuk mengatur luas" : "Drag to set the area"}
                  aria-valuetext={`${input.area} m²`}
                  onChange={(event) => apply({ area: fromSlider(Number(event.target.value), info.minArea, info.maxArea) })}
                />
                <p className="est-hint">
                  {number(info.minArea, lang)} – {number(info.maxArea, lang)} m²
                </p>
              </fieldset>

              {info.maxFloors > 1 ? (
                <fieldset className="est-floors">
                  <legend>{id ? "Jumlah lantai" : "Storeys"}</legend>
                  <div className="stepper">
                    <button type="button" aria-label={id ? "Kurangi lantai" : "Fewer storeys"} disabled={input.floors <= 1} onClick={() => apply({ floors: input.floors - 1 })}>
                      −
                    </button>
                    <output aria-live="polite">{input.floors}</output>
                    <button type="button" aria-label={id ? "Tambah lantai" : "More storeys"} disabled={input.floors >= info.maxFloors} onClick={() => apply({ floors: input.floors + 1 })}>
                      +
                    </button>
                  </div>
                  <p className="est-hint">{id ? `Maksimal ${info.maxFloors}` : `Up to ${info.maxFloors}`}</p>
                </fieldset>
              ) : null}
            </div>

            <fieldset>
              <legend>{id ? "Spesifikasi" : "Specification"}</legend>
              <div className="est-grades">
                {grades.map((grade) => (
                  <label key={grade} className={input.grade === grade ? "is-on" : ""}>
                    <input type="radio" name="grade" value={grade} checked={input.grade === grade} onChange={() => apply({ grade })} />
                    <b>{t(gradeInfo[grade].name)}</b>
                    <span>{rupiahShort(info.base[grade], lang)}/m²</span>
                    <small>{t(gradeInfo[grade].note)}</small>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="est-row">
              <fieldset className="est-region">
                <legend>
                  <label htmlFor="est-region">{id ? "Lokasi" : "Location"}</label>
                </legend>
                <select id="est-region" value={input.region} onChange={(event) => apply({ region: event.target.value as EstimateInput["region"] })}>
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {t(region.name)}
                    </option>
                  ))}
                </select>
              </fieldset>
            </div>

            <fieldset>
              <legend>{id ? "Pekerjaan tambahan" : "Extras"}</legend>
              <div className="est-addons">
                {allowedAddons.map((addon) => {
                  const on = input.addons.includes(addon.id);
                  return (
                    <label key={addon.id} className={on ? "is-on" : ""}>
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => apply({ addons: (on ? input.addons.filter((item) => item !== addon.id) : [...input.addons, addon.id]) as AddonId[] })}
                      />
                      <b>{t(addon.name)}</b>
                      <small>{t(addon.note)}</small>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </form>

          <aside className="est-result" aria-live="polite">
            <p className="mono">{id ? "Perkiraan biaya" : "Estimated cost"}</p>
            <p className="est-total">
              {rupiahShort(result.low, lang)} <span>–</span> {rupiahShort(result.high, lang)}
            </p>
            <p className="est-sum">{summary}</p>
            <dl className="est-keys">
              <div>
                <dt>{id ? "Biaya fisik per m²" : "Build cost per m²"}</dt>
                <dd>± {rupiahShort(result.perM2, lang)}</dd>
              </div>
              <div>
                <dt>{id ? "Lama pengerjaan" : "Build time"}</dt>
                <dd>
                  {weeksLabel(result.weeks, lang)} <small>{monthsLabel(result.weeks, lang)}</small>
                </dd>
              </div>
            </dl>

            <div className="est-block">
              <h3>{id ? "Rincian biaya fisik" : "Build cost breakdown"}</h3>
              <div
                className="seg"
                role="img"
                aria-label={`${id ? "Rincian biaya fisik" : "Build cost breakdown"}: ${result.breakdown.map((part) => `${part.name[lang]} ${part.share}%, ${rupiahShort(part.amount, lang)}`).join("; ")}`}
              >
                {result.breakdown.map((part, index) => (
                  <span
                    key={part.id}
                    tabIndex={0}
                    style={{ flexGrow: part.share, background: RAMP[index], color: INK_ON[index] }}
                    onPointerEnter={() => setTip(index)}
                    onPointerLeave={() => setTip(null)}
                    onFocus={() => setTip(index)}
                    onBlur={() => setTip(null)}
                  >
                    {part.share >= 11 ? `${part.share}%` : ""}
                    {tip === index ? (
                      <span className="seg-tip" role="tooltip">
                        <b>{rupiahShort(part.amount, lang)}</b>
                        {part.name[lang]} · {part.share}%
                      </span>
                    ) : null}
                  </span>
                ))}
              </div>
              <ul className="seg-legend">
                {result.breakdown.map((part, index) => (
                  <li key={part.id}>
                    <i style={{ background: RAMP[index] }} />
                    <span>{part.name[lang]}</span>
                    <b>{rupiahShort(part.amount, lang)}</b>
                  </li>
                ))}
                {result.addons.map((addon) => (
                  <li key={addon.id} className="seg-extra">
                    <i />
                    <span>{addon.name[lang]}</span>
                    <b>+ {rupiahShort(addon.amount, lang)}</b>
                  </li>
                ))}
              </ul>
            </div>

            <div className="est-block">
              <h3>{id ? "Jadwal termin" : "Payment schedule"}</h3>
              <ol className="est-terms">
                {result.terms.map((term) => (
                  <li key={term.name.id}>
                    <span className="est-term-share">{term.share}%</span>
                    <span>
                      <b>{term.name[lang]}</b>
                      <small>{term.when[lang]}</small>
                    </span>
                    <span className="est-term-amount">{rupiahShort(term.amount, lang)}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="est-actions">
              <a
                className="btn btn-gold"
                href="#kontak"
                onClick={() =>
                  send("survey", {
                    kind: info.name.id,
                    area: input.area,
                    note: `${id ? "Estimasi dari kalkulator" : "Estimate from the calculator"}: ${summary}. ${rupiahShort(result.low, lang)} – ${rupiahShort(result.high, lang)}, ${weeksLabel(result.weeks, lang)}.`,
                  })
                }
              >
                {id ? "Minta survei dengan estimasi ini" : "Request a survey with this estimate"}
              </a>
              <button type="button" className="btn btn-ghost" onClick={share}>
                {copied ? (id ? "Tautan tersalin" : "Link copied") : id ? "Salin tautan" : "Copy link"}
              </button>
            </div>
            <p className="est-fine">{id ? "Angka contoh untuk demo. Belum termasuk PPN, harga tanah, dan furnitur lepas. Penawaran resmi dibuat setelah survei." : "Sample figures for this demo. Excludes VAT, land and loose furniture. A formal quote follows the site survey."}</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
