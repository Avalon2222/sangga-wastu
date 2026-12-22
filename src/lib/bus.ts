import type { EstimateInput } from "./estimate.ts";

/** Pesan antarbagian halaman: obrolan mengisi kalkulator, kalkulator mengisi formulir survei, dan seterusnya. */
type Events = {
  estimate: Partial<EstimateInput>;
  track: string;
  survey: { kind?: string; area?: number; note?: string };
};

export function send<K extends keyof Events>(name: K, detail: Events[K]): void {
  window.dispatchEvent(new CustomEvent(`sangga:${name}`, { detail }));
}

export function listen<K extends keyof Events>(name: K, handler: (detail: Events[K]) => void): () => void {
  const wrapped = (event: Event) => handler((event as CustomEvent<Events[K]>).detail);
  window.addEventListener(`sangga:${name}`, wrapped);
  return () => window.removeEventListener(`sangga:${name}`, wrapped);
}
