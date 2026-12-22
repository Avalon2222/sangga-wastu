"use client";

import { Fragment, useState } from "react";
import type { CSSProperties } from "react";
import { services } from "@/data/services";
import { send } from "@/lib/bus";
import { useLang } from "./LangProvider";

/** Enam layanan. Di layar lebar daftar di kiri dan rincian di kanan, di ponsel menjadi akordeon. */
export function Services() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [active, setActive] = useState(services[0]!.id);

  return (
    <section className="sec sec-paper" id="layanan">
      <div className="wrap">
        <header className="sec-head" data-reveal>
          <p className="eyebrow">{id ? "Layanan" : "Services"}</p>
          <h2>
            {id ? "Satu kontrak," : "One contract,"} <em>{id ? "dari gambar sampai kunci." : "from drawings to keys."}</em>
          </h2>
          <p>{id ? "Pilih jenis pekerjaan untuk melihat cakupan, kisaran biaya, dan lama pengerjaannya." : "Pick a type of work to see its scope, price range and how long it takes."}</p>
        </header>

        <div className="svc" data-reveal>
          {services.map((service, index) => {
            const open = service.id === active;
            return (
              <Fragment key={service.id}>
                <button
                  type="button"
                  className={`svc-tab${open ? " is-on" : ""}`}
                  style={{ "--row": index + 1 } as CSSProperties}
                  aria-expanded={open}
                  aria-controls={`svc-${service.id}`}
                  onClick={() => setActive(service.id)}
                  onMouseEnter={() => {
                    if (window.matchMedia("(hover: hover) and (min-width: 900px)").matches) setActive(service.id);
                  }}
                >
                  <span className="mono">0{index + 1}</span>
                  <b>{t(service.name)}</b>
                  <small>{t(service.line)}</small>
                  <i aria-hidden="true" />
                </button>
                <div className="svc-panel" id={`svc-${service.id}`} hidden={!open}>
                  <p className="svc-body">{t(service.body)}</p>
                  <ul className="svc-list">
                    {service.includes.map((item) => (
                      <li key={item.id}>{t(item)}</li>
                    ))}
                  </ul>
                  <dl className="svc-facts">
                    {service.facts.map((fact) => (
                      <div key={fact.label.id}>
                        <dt>{t(fact.label)}</dt>
                        <dd>{t(fact.value)}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="svc-actions">
                    {service.kind ? (
                      <a className="btn btn-ink btn-small" href="#estimasi" onClick={() => send("estimate", { kind: service.kind! })}>
                        {id ? "Hitung estimasinya" : "Estimate this"}
                      </a>
                    ) : null}
                    <a className="btn btn-line btn-small" href="#kontak" onClick={() => send("survey", { kind: service.name.id })}>
                      {id ? "Konsultasi" : "Talk to us"}
                    </a>
                  </div>
                </div>
              </Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
