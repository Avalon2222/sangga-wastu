"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { Film, FilmSource, FilmState } from "./film";

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** Muncul di a sampai b, bertahan, lalu hilang di c sampai d. */
export const band = (p: number, a: number, b: number, c: number, d: number) => Math.min(smooth(span(p, a, b)), 1 - smooth(span(p, c, d)));

export type FrameInfo<S extends FilmSource> = {
  /** Posisi scroll di dalam adegan, 0 sampai 1, sudah dilunakkan. */
  p: number;
  now: number;
  /** Waktu saat adegan siap ditampilkan. */
  born: number;
  reduced: boolean;
  shot: S;
  film: Film | null;
};

type Options<S extends FilmSource> = {
  root: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  shots: { wide: S; tall: S };
  /** Dipanggil tiap frame: memetakan posisi scroll menjadi keadaan adegan. */
  frame: (info: FrameInfo<S>) => Partial<FilmState>;
  /** Dipanggil setelah adegan digambar, misalnya untuk menempatkan label. */
  after?: (info: FrameInfo<S> & { film: Film }) => void;
};

/**
 * Menghubungkan posisi scroll dengan adegan tiga dimensi. Elemen dengan atribut
 * data-band="a,b,c,d" otomatis muncul dan hilang pada rentang scroll tersebut.
 */
export function useScrollFilm<S extends FilmSource>({ root, canvas, shots, frame, after }: Options<S>) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const frameRef = useRef(frame);
  const afterRef = useRef(after);
  const shotsRef = useRef(shots);
  frameRef.current = frame;
  afterRef.current = after;

  useEffect(() => {
    const host = root.current;
    const surface = canvas.current;
    if (!host || !surface) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tallQuery = window.matchMedia("(max-aspect-ratio: 4/5)");
    const pick = () => shotsRef.current[tallQuery.matches ? "tall" : "wide"];
    let film: Film | null = null;
    let shot = pick();
    let raf = 0;
    let alive = true;
    let onScreen = false;
    let wanted = false;
    let current = -1;
    let born = 0;
    let lastKey = "";
    let lastTime = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const layers = Array.from(host.querySelectorAll<HTMLElement>("[data-band]")).map((node) => ({
      node,
      range: node.dataset.band!.split(",").map(Number) as [number, number, number, number],
      shown: -1,
    }));

    const start = async (which: S) => {
      try {
        const { Film: Engine } = await import("./film");
        if (!alive) return;
        const next = new Engine(surface, which);
        await next.load();
        if (!alive) {
          next.dispose();
          return;
        }
        film?.dispose();
        film = next;
        shot = which;
        born = performance.now();
        lastKey = "";
        setReady(true);
      } catch {
        setFailed(true);
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!onScreen) return;
      const box = host.getBoundingClientRect();
      const range = Math.max(1, box.height - window.innerHeight);
      const target = clamp01(-box.top / range);
      // Pelunakan berbasis waktu, jadi rasanya sama di layar 60 Hz maupun 120 Hz.
      const dt = Math.min(120, now - (lastTime || now));
      lastTime = now;
      if (current < 0 || reduced) current = target;
      current += (target - current) * (1 - Math.exp(-dt / 115));
      if (Math.abs(target - current) < 0.00015) current = target;
      const p = current;
      const follow = 1 - Math.exp(-dt / 260);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;

      for (const layer of layers) {
        const [a, b, c, d] = layer.range;
        const value = Math.round(band(p, a, b, c, d) * 1000) / 1000;
        if (value !== layer.shown) {
          layer.shown = value;
          layer.node.style.opacity = String(value);
          layer.node.style.transform = `translate3d(0, ${(1 - value) * 18}px, 0)`;
          layer.node.style.visibility = value < 0.004 ? "hidden" : "visible";
        }
      }

      const info = { p, now, born, reduced, shot, film };
      const state = frameRef.current(info);
      if (!film) return;
      film.setPointer(reduced ? 0 : pointer.x, reduced ? 0 : pointer.y);
      const key = `${Object.values(state).map((n) => (n as number).toFixed(4)).join("|")}|${pointer.x.toFixed(3)}|${pointer.y.toFixed(3)}`;
      if (key !== lastKey) {
        lastKey = key;
        film.set(state);
        film.render();
      }
      afterRef.current?.({ ...info, film });
    };

    // Adegan baru dimuat saat hampir terlihat, supaya halaman awal tetap ringan.
    const watcher = new IntersectionObserver(
      ([entry]) => {
        onScreen = Boolean(entry?.isIntersecting);
        if (onScreen && !wanted) {
          wanted = true;
          void start(shot);
        }
      },
      { rootMargin: "60% 0px" },
    );
    watcher.observe(host);
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onResize = () => {
      film?.resize();
      lastKey = "";
    };
    const onFlip = () => {
      const next = pick();
      if (next !== shot && wanted) void start(next);
      else shot = next;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    tallQuery.addEventListener("change", onFlip);
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      watcher.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      tallQuery.removeEventListener("change", onFlip);
      film?.dispose();
    };
  }, [root, canvas]);

  return { ready, failed };
}
