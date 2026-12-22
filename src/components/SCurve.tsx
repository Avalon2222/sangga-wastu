"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { number } from "@/lib/format";
import type { Snapshot } from "@/lib/track";
import type { Lang } from "@/lib/types";

type Props = { view: Snapshot; weeks: number; lang: Lang };

const PAD = { top: 26, right: 18, bottom: 34, left: 44 };

/** Kurva S: rencana dan realisasi progres kumulatif per minggu. */
export function SCurve({ view, weeks, lang }: Props) {
  const id = lang === "id";
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const watcher = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry!.contentRect.width))));
    watcher.observe(node);
    return () => watcher.disconnect();
  }, []);

  const height = Math.round(Math.min(340, Math.max(230, width * 0.46)));
  const innerW = width - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;
  const x = (week: number) => PAD.left + (week / weeks) * innerW;
  const y = (value: number) => PAD.top + (1 - value / 100) * innerH;

  const { planPath, realPath, areaPath } = useMemo(() => {
    const plan = view.series.map((point, index) => `${index ? "L" : "M"}${x(point.week).toFixed(1)},${y(point.plan).toFixed(1)}`).join("");
    const done = view.series.filter((point) => point.real !== null);
    const real = done.map((point, index) => `${index ? "L" : "M"}${x(point.week).toFixed(1)},${y(point.real!).toFixed(1)}`).join("");
    const area = done.length ? `${real}L${x(done.at(-1)!.week).toFixed(1)},${y(0).toFixed(1)}L${x(0).toFixed(1)},${y(0).toFixed(1)}Z` : "";
    return { planPath: plan, realPath: real, areaPath: area };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, width, weeks]);

  const baseStep = weeks <= 20 ? 2 : weeks <= 44 ? 5 : 10;
  const tickStep = innerW / (weeks / baseStep) < 34 ? baseStep * 2 : baseStep;
  const unit = id ? "minggu" : "week";
  // Angka minggu yang terlalu dekat dengan label satuan di ujung sumbu tidak ditampilkan.
  const unitRoom = unit.length * 7 + 16;
  const ticks = Array.from({ length: Math.floor(weeks / tickStep) + 1 }, (_, index) => index * tickStep).filter(
    (week) => x(week) < width - PAD.right - unitRoom,
  );
  const shown = hover ?? null;
  const point = shown !== null ? view.series[shown]! : null;
  const tipLeft = point ? Math.min(width - 176, Math.max(8, x(point.week) + (x(point.week) > width * 0.62 ? -176 : 14))) : 0;

  const pick = (clientX: number) => {
    const box = host.current!.getBoundingClientRect();
    const week = Math.round(((clientX - box.left - PAD.left) / innerW) * weeks);
    setHover(Math.min(weeks, Math.max(0, week)));
  };

  const nowX = x(view.week);
  const realY = y(view.real);
  // Label realisasi diletakkan di sisi yang lebih lapang dari titik terakhir.
  const labelLeft = nowX > width * 0.55;
  const rows = view.series.filter((item) => item.week % (weeks <= 20 ? 2 : 4) === 0 || item.week === view.week || item.week === weeks);

  return (
    <div className="viz">
      <ul className="viz-legend" aria-hidden="true">
        <li>
          <i className="viz-key viz-key-plan" />
          {id ? "Rencana" : "Planned"}
        </li>
        <li>
          <i className="viz-key viz-key-real" />
          {id ? "Realisasi" : "Actual"}
        </li>
      </ul>
      <div
        className="viz-plot"
        ref={host}
        tabIndex={0}
        role="group"
        aria-label={
          id
            ? `Kurva S. Minggu ${view.week} dari ${weeks}: rencana ${number(view.plan, lang, 1)} persen, realisasi ${number(view.real, lang, 1)} persen. Gunakan panah kiri dan kanan untuk membaca tiap minggu.`
            : `S-curve. Week ${view.week} of ${weeks}: planned ${number(view.plan, lang, 1)} percent, actual ${number(view.real, lang, 1)} percent. Use the left and right arrows to read each week.`
        }
        onPointerMove={(event) => pick(event.clientX)}
        onPointerDown={(event) => pick(event.clientX)}
        onPointerLeave={() => setHover(null)}
        onFocus={() => setHover((current) => current ?? view.week)}
        onBlur={() => setHover(null)}
        onKeyDown={(event) => {
          const move = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : event.key === "Home" ? -weeks : event.key === "End" ? weeks : 0;
          if (!move) return;
          event.preventDefault();
          setHover((current) => Math.min(weeks, Math.max(0, (current ?? view.week) + move)));
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {[0, 25, 50, 75, 100].map((value) => (
            <g key={value}>
              <line className={value === 0 ? "viz-axis" : "viz-grid"} x1={PAD.left} x2={width - PAD.right} y1={y(value)} y2={y(value)} />
              <text className="viz-tick" x={PAD.left - 10} y={y(value) + 4} textAnchor="end">
                {value}%
              </text>
            </g>
          ))}
          {ticks.map((week) => (
            <text key={week} className="viz-tick" x={x(week)} y={height - 12} textAnchor="middle">
              {week}
            </text>
          ))}
          <text className="viz-tick" x={width - PAD.right} y={height - 12} textAnchor="end">
            {unit}
          </text>

          <line className="viz-now" x1={nowX} x2={nowX} y1={PAD.top - 6} y2={y(0)} />
          <text className="viz-now-label" x={nowX} y={PAD.top - 11} textAnchor={nowX > width - 90 ? "end" : nowX < 80 ? "start" : "middle"}>
            {id ? `Minggu ${view.week}` : `Week ${view.week}`}
          </text>

          {areaPath ? <path className="viz-area" d={areaPath} /> : null}
          <path className="viz-line viz-line-plan" d={planPath} />
          <path className="viz-line viz-line-real" d={realPath} />
          <circle className="viz-dot" cx={nowX} cy={realY} r={5} />
          <text className="viz-label" x={nowX + (labelLeft ? -12 : 12)} y={realY + (view.gap >= 0 ? -10 : 18)} textAnchor={labelLeft ? "end" : "start"}>
            {number(view.real, lang, 1)}%
          </text>

          {point ? <line className="viz-cross" x1={x(point.week)} x2={x(point.week)} y1={PAD.top} y2={y(0)} /> : null}
          {point ? <circle className="viz-dot viz-dot-plan" cx={x(point.week)} cy={y(point.plan)} r={4} /> : null}
          {point && point.real !== null ? <circle className="viz-dot" cx={x(point.week)} cy={y(point.real)} r={4} /> : null}
        </svg>
        {point ? (
          <div className="viz-tip" style={{ left: tipLeft, top: PAD.top + 4 }} role="status">
            <p>{id ? `Minggu ${point.week}` : `Week ${point.week}`}</p>
            <dl>
              <div>
                <dt>
                  <i className="viz-key viz-key-plan" />
                  {id ? "Rencana" : "Planned"}
                </dt>
                <dd>{number(point.plan, lang, 1)}%</dd>
              </div>
              <div>
                <dt>
                  <i className="viz-key viz-key-real" />
                  {id ? "Realisasi" : "Actual"}
                </dt>
                <dd>{point.real === null ? "–" : `${number(point.real, lang, 1)}%`}</dd>
              </div>
              {point.real !== null ? (
                <div>
                  <dt>{id ? "Selisih" : "Gap"}</dt>
                  <dd>
                    {point.real - point.plan > 0 ? "+" : ""}
                    {number(Math.round((point.real - point.plan) * 10) / 10, lang, 1)} {id ? "poin" : "pts"}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        ) : null}
      </div>
      <details className="viz-table">
        <summary>{id ? "Lihat data sebagai tabel" : "View the data as a table"}</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{id ? "Minggu" : "Week"}</th>
              <th scope="col">{id ? "Rencana" : "Planned"}</th>
              <th scope="col">{id ? "Realisasi" : "Actual"}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.week}>
                <th scope="row">{row.week}</th>
                <td>{number(row.plan, lang, 1)}%</td>
                <td>{row.real === null ? "–" : `${number(row.real, lang, 1)}%`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
