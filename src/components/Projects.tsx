"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { projects, projectTypes, typeNames } from "@/data/projects";
import type { Project, ProjectType } from "@/data/projects";
import { send } from "@/lib/bus";
import { number, weeksLabel } from "@/lib/format";
import type { Lang } from "@/lib/types";
import { useLang } from "./LangProvider";

function scheduleLabel(project: Project, lang: Lang): { text: string; tone: "good" | "flat" | "warn" } {
  const days = project.schedule;
  if (days < 0) return { text: lang === "id" ? `${-days} hari lebih cepat` : `${-days} days early`, tone: "good" };
  if (days > 0) return { text: lang === "id" ? `${days} hari terlambat` : `${days} days late`, tone: "warn" };
  return { text: lang === "id" ? "Tepat waktu" : "On time", tone: "flat" };
}

const floorsLabel = (floors: number, lang: Lang) => (lang === "id" ? `${floors} lantai` : `${floors} ${floors === 1 ? "storey" : "storeys"}`);

/** Empat proyek berfoto, lalu indeks seluruh proyek yang bisa disaring per jenis. */
export function Projects() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [filter, setFilter] = useState<ProjectType | "semua">("semua");
  const [picked, setPicked] = useState<Project | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const featured = useMemo(() => projects.filter((project) => project.image), []);
  const listed = useMemo(() => projects.filter((project) => filter === "semua" || project.type === filter), [filter]);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (picked && !node.open) {
      node.showModal();
      // Fokus awal jatuh ke tombol di bawah; isi dialog tetap dibuka dari atas.
      node.scrollTop = 0;
    }
    if (!picked && node.open) node.close();
  }, [picked]);

  return (
    <section className="sec sec-paper" id="proyek">
      <div className="wrap">
        <header className="sec-head sec-head-row" data-reveal>
          <div>
            <p className="eyebrow">{id ? "Proyek" : "Projects"}</p>
            <h2>
              {id ? "Dibangun," : "Built,"} <em>{id ? "dicatat, dibuktikan." : "recorded, proven."}</em>
            </h2>
          </div>
          <p>{id ? "Setiap proyek dicatat luas, durasi, dan ketepatan jadwalnya, termasuk yang terlambat. Klik proyek untuk melihat rinciannya." : "Every project is logged with its area, duration and schedule performance, including the late ones. Click a project for details."}</p>
        </header>

        <div className="work" data-reveal>
          {featured.map((project, index) => (
            <button type="button" key={project.id} className={`work-card${index === 0 ? " work-card-lead" : ""}`} onClick={() => setPicked(project)}>
              <img src={project.image!.src} alt={t(project.image!.alt)} loading="lazy" decoding="async" style={{ objectPosition: project.image!.position }} />
              <span className="work-info">
                <span className="mono">
                  {t(typeNames[project.type])} · {project.year}
                </span>
                <b>{project.name}</b>
                <small>
                  <span className="work-place">{project.city} · </span>
                  {number(project.area, lang)} m² · {weeksLabel(project.weeks, lang)}
                </small>
              </span>
              {project.status === "berjalan" ? <span className="work-live mono">{id ? "Sedang berjalan" : "In progress"}</span> : null}
            </button>
          ))}
        </div>

        <div className="index" data-reveal>
          <div className="index-top">
            <h3>{id ? "Indeks proyek" : "Project index"}</h3>
            <div className="chips" role="group" aria-label={id ? "Saring jenis proyek" : "Filter by project type"}>
              <button type="button" aria-pressed={filter === "semua"} onClick={() => setFilter("semua")}>
                {id ? "Semua" : "All"} <i>{projects.length}</i>
              </button>
              {projectTypes.map((type) => (
                <button type="button" key={type} aria-pressed={filter === type} onClick={() => setFilter(type)}>
                  {t(typeNames[type])} <i>{projects.filter((project) => project.type === type).length}</i>
                </button>
              ))}
            </div>
          </div>
          <table className="index-table">
            <thead>
              <tr>
                <th scope="col">{id ? "Proyek" : "Project"}</th>
                <th scope="col">{id ? "Jenis" : "Type"}</th>
                <th scope="col" className="num">
                  {id ? "Luas" : "Area"}
                </th>
                <th scope="col" className="num">
                  {id ? "Durasi" : "Duration"}
                </th>
                <th scope="col" className="num">
                  {id ? "Tahun" : "Year"}
                </th>
                <th scope="col">{id ? "Jadwal" : "Schedule"}</th>
              </tr>
            </thead>
            <tbody>
              {listed.map((project) => {
                const schedule = scheduleLabel(project, lang);
                return (
                  <tr key={project.id} onClick={() => setPicked(project)}>
                    <th scope="row">
                      <button type="button" onClick={() => setPicked(project)}>
                        {project.name}
                      </button>
                      <small>{project.city}</small>
                    </th>
                    <td data-label={id ? "Jenis" : "Type"}>{t(typeNames[project.type])}</td>
                    <td className="num" data-label={id ? "Luas" : "Area"}>
                      {number(project.area, lang)} m²
                    </td>
                    <td className="num" data-label={id ? "Durasi" : "Duration"}>
                      {weeksLabel(project.weeks, lang)}
                    </td>
                    <td className="num" data-label={id ? "Tahun" : "Year"}>
                      {project.year}
                    </td>
                    <td data-label={id ? "Jadwal" : "Schedule"}>
                      <span className={`pill pill-${schedule.tone}`}>{project.status === "berjalan" ? `${id ? "Berjalan" : "Live"} · ${schedule.text}` : schedule.text}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <dialog
        ref={dialog}
        className="sheet-dialog"
        aria-labelledby="project-title"
        onClose={() => setPicked(null)}
        onClick={(event) => {
          if (event.target === dialog.current) setPicked(null);
        }}
      >
        {picked ? (
          <article>
            {picked.image ? <img src={picked.image.src} alt={t(picked.image.alt)} style={{ objectPosition: picked.image.position }} /> : null}
            <div className="sheet-body">
              <p className="mono">
                {t(typeNames[picked.type])} · {picked.city}
              </p>
              <h3 id="project-title">{picked.name}</h3>
              <p>{t(picked.note)}</p>
              <dl className="sheet-facts">
                <div>
                  <dt>{id ? "Luas bangunan" : "Floor area"}</dt>
                  <dd>
                    {number(picked.area, lang)} m² · {floorsLabel(picked.floors, lang)}
                  </dd>
                </div>
                <div>
                  <dt>{id ? "Durasi" : "Duration"}</dt>
                  <dd>
                    {weeksLabel(picked.weeks, lang)} · {picked.year}
                  </dd>
                </div>
                <div>
                  <dt>{id ? "Lingkup" : "Scope"}</dt>
                  <dd>{t(picked.scope)}</dd>
                </div>
                <div>
                  <dt>{id ? "Pemilik" : "Client"}</dt>
                  <dd>{t(picked.client)}</dd>
                </div>
                <div>
                  <dt>{id ? "Jadwal" : "Schedule"}</dt>
                  <dd>{scheduleLabel(picked, lang).text}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{picked.status === "berjalan" ? (id ? "Sedang berjalan" : "In progress") : id ? "Selesai" : "Completed"}</dd>
                </div>
              </dl>
              <div className="sheet-actions">
                {picked.track ? (
                  <a
                    className="btn btn-ink btn-small"
                    href="#pantau"
                    onClick={() => {
                      send("track", picked.track!);
                      setPicked(null);
                    }}
                  >
                    {id ? "Pantau progresnya" : "Track its progress"}
                  </a>
                ) : null}
                <button type="button" className="btn btn-line btn-small" onClick={() => setPicked(null)}>
                  {id ? "Tutup" : "Close"}
                </button>
              </div>
            </div>
          </article>
        ) : null}
      </dialog>
    </section>
  );
}
