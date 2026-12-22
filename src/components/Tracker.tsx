"use client";

import { useEffect, useMemo, useState } from "react";
import { dataDate, findTracked, trackedCodes } from "@/data/tracker";
import { listen } from "@/lib/bus";
import { addDays, number, rupiahShort, shortDate } from "@/lib/format";
import { readCode, snapshot } from "@/lib/track";
import type { Health } from "@/lib/track";
import type { Text } from "@/lib/types";
import { useLang } from "./LangProvider";
import { SCurve } from "./SCurve";

const healthText: Record<Health, Text> = {
  ahead: { id: "Lebih cepat dari rencana", en: "Ahead of plan" },
  "on-track": { id: "Sesuai rencana", en: "On plan" },
  watch: { id: "Di belakang rencana", en: "Behind plan" },
};

const healthIcon: Record<Health, string> = { ahead: "▲", "on-track": "●", watch: "▼" };

/** Dasbor pantau proyek. Data yang tampil adalah data contoh untuk tiga kode. */
export function Tracker() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [code, setCode] = useState(trackedCodes[0]!);
  const [draft, setDraft] = useState("");
  const [missing, setMissing] = useState("");

  const open = (raw: string) => {
    const read = readCode(raw);
    if (read && findTracked(read)) {
      setCode(read);
      setMissing("");
      setDraft("");
    } else {
      setMissing(raw.trim().toUpperCase().slice(0, 12) || "—");
    }
  };

  useEffect(() => {
    const show = (raw: string) => {
      const read = readCode(raw);
      if (read && findTracked(read)) {
        setCode(read);
        setMissing("");
      }
    };
    // Tautan seperti ?kode=SW-2502#pantau langsung membuka dasbor proyeknya.
    show(new URLSearchParams(window.location.search).get("kode") ?? "");
    return listen("track", show);
  }, []);

  const project = findTracked(code)!;
  const view = useMemo(() => snapshot(project), [project]);
  const finish = addDays(project.start, view.forecast * 7 - 1);
  const due = view.payments.find((item) => item.state === "due");

  return (
    <section className="sec sec-ink track-sec" id="pantau">
      <div className="wrap">
        <header className="sec-head sec-head-row" data-reveal>
          <div>
            <p className="eyebrow">{id ? "Pantau proyek" : "Track a project"}</p>
            <h2>
              {id ? "Progres terbuka," : "Progress in the open,"} <em>{id ? "minggu demi minggu." : "week by week."}</em>
            </h2>
          </div>
          <p>{id ? "Pemilik proyek memantau pekerjaan dari mana saja dengan kode pantau. Coba salah satu kode contoh di bawah ini." : "Owners follow their build from anywhere with a tracking code. Try one of the sample codes below."}</p>
        </header>

        <div className="track-bar" data-reveal>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              open(draft);
            }}
          >
            <label htmlFor="track-code">{id ? "Kode pantau" : "Tracking code"}</label>
            <input id="track-code" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="SW-2417" autoComplete="off" maxLength={12} spellCheck={false} />
            <button type="submit" className="btn btn-gold btn-small">
              {id ? "Buka" : "Open"}
            </button>
          </form>
          <div className="chips chips-dark" role="group" aria-label={id ? "Kode contoh" : "Sample codes"}>
            <span className="mono">{id ? "Kode contoh" : "Samples"}</span>
            {trackedCodes.map((item) => (
              <button type="button" key={item} aria-pressed={item === code} onClick={() => open(item)}>
                {item}
              </button>
            ))}
          </div>
          {missing ? (
            <p className="track-miss" role="alert">
              {id ? `Kode ${missing} tidak ditemukan. Pakai salah satu kode contoh.` : `Code ${missing} was not found. Use one of the sample codes.`}
            </p>
          ) : null}
        </div>

        <article className="dash" aria-live="polite" data-reveal>
          <header className="dash-head">
            <div>
              <p className="mono">
                {project.code} · {t(project.client)}
              </p>
              <h3>{project.name}</h3>
              <p>
                {project.place} · {id ? "mulai" : "started"} {shortDate(project.start, lang)}
              </p>
            </div>
            <p className={`status status-${view.health}`}>
              <span aria-hidden="true">{healthIcon[view.health]}</span>
              {t(healthText[view.health])}
            </p>
          </header>

          <dl className="tiles">
            <div>
              <dt>{id ? "Progres fisik" : "Physical progress"}</dt>
              <dd>{number(view.real, lang, 1)}%</dd>
              <span className="meter">
                <i style={{ width: `${view.real}%` }} />
                <u style={{ left: `${view.plan}%` }} />
              </span>
              <small>
                {id ? "Rencana" : "Plan"} {number(view.plan, lang, 1)}%
              </small>
            </div>
            <div>
              <dt>{id ? "Minggu berjalan" : "Current week"}</dt>
              <dd>
                {view.week}
                <small>/{project.weeks}</small>
              </dd>
              <small>{id ? `${project.weeks - view.week} minggu lagi` : `${project.weeks - view.week} weeks to go`}</small>
            </div>
            <div>
              <dt>{id ? "Selisih dari rencana" : "Gap to plan"}</dt>
              <dd>
                {view.gap > 0 ? "+" : ""}
                {number(view.gap, lang, 1)}
                <small> {id ? "poin" : "pts"}</small>
              </dd>
              <small>{id ? `${project.rainDays} hari hujan tercatat` : `${project.rainDays} rain days logged`}</small>
            </div>
            <div>
              <dt>{id ? "Perkiraan selesai" : "Forecast finish"}</dt>
              <dd className="tiles-date">{shortDate(finish, lang)}</dd>
              <small>
                {view.forecast === project.weeks
                  ? id
                    ? "Sesuai kontrak"
                    : "As contracted"
                  : view.forecast < project.weeks
                    ? id
                      ? `${project.weeks - view.forecast} minggu lebih cepat`
                      : `${project.weeks - view.forecast} weeks early`
                    : id
                      ? `${view.forecast - project.weeks} minggu lebih lambat`
                      : `${view.forecast - project.weeks} weeks late`}
              </small>
            </div>
          </dl>

          <div className="dash-grid">
            <section className="panel panel-chart">
              <h4>{id ? "Kurva S: rencana dan realisasi" : "S-curve: planned and actual"}</h4>
              <SCurve view={view} weeks={project.weeks} lang={lang} />
            </section>

            <section className="panel">
              <h4>{id ? "Tonggak pekerjaan" : "Milestones"}</h4>
              <ol className="miles">
                {view.milestones.map((item) => (
                  <li key={item.name.id} className={`is-${item.state}`}>
                    <span aria-hidden="true">{item.state === "done" ? "✓" : ""}</span>
                    <b>{t(item.name)}</b>
                    <small>
                      {id ? "Minggu" : "Week"} {item.week}
                      {item.state === "now" ? ` · ${id ? "sedang dikerjakan" : "in progress"}` : ""}
                    </small>
                  </li>
                ))}
              </ol>
            </section>

            <section className="panel panel-log">
              <h4>{id ? "Catatan mingguan" : "Weekly log"}</h4>
              <ul className="log">
                {project.log.map((entry) => (
                  <li key={entry.week} className={`log-${entry.tone}`}>
                    <p className="mono">
                      {id ? "Minggu" : "Week"} {entry.week} · {shortDate(addDays(project.start, entry.week * 7 - 3), lang)}
                    </p>
                    <b>{t(entry.title)}</b>
                    <p>{t(entry.body)}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel">
              <h4>{id ? "Termin pembayaran" : "Payments"}</h4>
              <ol className="pays">
                {view.payments.map((item) => (
                  <li key={item.name.id} className={`is-${item.state}`}>
                    <span>
                      <b>{t(item.name)}</b>
                      <small>
                        {item.share}% · {rupiahShort(item.amount, lang)}
                      </small>
                    </span>
                    <em>{item.state === "paid" ? (id ? "Lunas" : "Paid") : item.state === "due" ? (id ? "Berikutnya" : "Next") : id ? "Nanti" : "Later"}</em>
                  </li>
                ))}
              </ol>
              {due ? (
                <p className="panel-note">
                  {id ? `Termin berikutnya ditagih saat progres mencapai ${Math.min(100, due.atProgress)}%.` : `The next payment falls due at ${Math.min(100, due.atProgress)}% progress.`}
                </p>
              ) : null}

              <h4 className="panel-sub">{id ? "Dua minggu ke depan" : "Next two weeks"}</h4>
              <ul className="next">
                {project.next.map((item) => (
                  <li key={item.id}>{t(item)}</li>
                ))}
              </ul>

              <dl className="crew">
                <div>
                  <dt>{id ? "Manajer proyek" : "Project manager"}</dt>
                  <dd>{project.manager}</dd>
                </div>
                <div>
                  <dt>{id ? "Pekerja di lokasi" : "Crew on site"}</dt>
                  <dd>{project.crew}</dd>
                </div>
                <div>
                  <dt>{id ? "Hari tanpa kecelakaan" : "Days without incident"}</dt>
                  <dd>{project.safeDays}</dd>
                </div>
              </dl>
            </section>
          </div>
          <p className="dash-foot">{id ? `Data contoh per ${shortDate(dataDate, lang)}. Pada proyek sungguhan, dasbor ini diperbarui dari laporan mingguan.` : `Sample data as of ${shortDate(dataDate, lang)}. On a real project this dashboard is updated from the weekly report.`}</p>
        </article>
      </div>
    </section>
  );
}
