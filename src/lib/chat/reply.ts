import { findTracked } from "../../data/tracker.ts";
import { kindInfo, kinds } from "../estimate.ts";
import { rupiahShort } from "../format.ts";
import { readCode } from "../track.ts";
import type { Lang } from "../types.ts";
import { budgetLines, estimateCard, isReady, readBrief, trackCard } from "./plan.ts";
import type { Brief, Card } from "./plan.ts";
import { conceptReply, quickReply } from "./quick.ts";
import type { Reply } from "./quick.ts";

export type Turn = { role: "user" | "assistant"; text: string };
export type Answer = Reply & { card?: Card };

/** Kebutuhan dari seluruh obrolan: pesan terbaru menimpa yang lama. */
export function briefFromTurns(turns: Turn[]): Brief {
  return turns.filter((turn) => turn.role === "user").reduce<Brief>((brief, turn) => ({ ...brief, ...readBrief(turn.text) }), {});
}

/** Pesan ini menyebut ukuran, anggaran, spesifikasi, atau lokasi bangunan, bukan sekadar bertanya soal garansi, termin, atau izin. */
export function talksSizing(text: string): boolean {
  const fresh = readBrief(text);
  const sizing = fresh.area !== undefined || fresh.budget !== undefined || fresh.floors !== undefined || fresh.grade !== undefined || fresh.region !== undefined;
  const asksOther = /garansi|warranty|termin|pembayaran|payment|izin|pbg|slf|permit|berapa lama|how long/i.test(text) && fresh.area === undefined && fresh.budget === undefined;
  return sizing && !asksOther;
}

/**
 * Jawaban yang tidak diserahkan ke model bahasa: kartu progres untuk kode pantau, kartu estimasi
 * untuk kebutuhan yang sudah lengkap, pilihan luas untuk anggaran tanpa luas, dan keterangan
 * bahwa situs ini proyek konsep. Null berarti pesan terakhir tidak termasuk semuanya.
 */
export function engineAnswer(turns: Turn[], lang: Lang): Answer | null {
  const id = lang === "id";
  const text = turns.at(-1)?.text ?? "";

  const code = readCode(text);
  if (code) {
    const project = findTracked(code);
    if (!project) {
      return {
        section: "pantau",
        text: id ? `Kode ${code} tidak ditemukan. Periksa lagi kodenya di surat kontrak, atau hubungi manajer proyek Anda.` : `Code ${code} was not found. Please check it against your contract, or contact your project manager.`,
      };
    }
    return { section: "pantau", card: trackCard(project, lang), text: id ? "Ini ringkasan progresnya. Dasbor lengkapnya ada di bagian Pantau Proyek." : "Here is the progress summary. The full dashboard is under Track a Project." };
  }

  const fresh = readBrief(text);
  const brief = briefFromTurns(turns);

  if (talksSizing(text)) {
    if (isReady(brief)) {
      return { section: "estimasi", card: estimateCard(brief, lang), text: id ? "Ini perkiraan awalnya. Buka di kalkulator untuk mengatur spesifikasi dan pekerjaan tambahan." : "Here is a first estimate. Open it in the estimator to adjust the specification and extras." };
    }
    if (brief.budget && !brief.area) {
      const kind = brief.kind ?? "rumah";
      const floors = Math.min(brief.floors ?? (kind === "rumah" ? 2 : 1), kindInfo[kind].maxFloors);
      const lines = budgetLines(brief.budget, kind, floors, brief.region ?? "jabodetabek", lang);
      return {
        section: "estimasi",
        text: `${id ? `Dengan ${rupiahShort(brief.budget, lang)}, ${kindInfo[kind].name.id.toLowerCase()} ${floors} lantai yang bisa dibangun:` : `With ${rupiahShort(brief.budget, lang)}, a ${floors}-storey ${kindInfo[kind].name.en.toLowerCase()} could be:`}\n${lines.join("\n")}\n${id ? "Sebutkan luas yang diinginkan untuk rincian lengkapnya." : "Give me a floor area for the full breakdown."}`,
      };
    }
  }

  if (fresh.kind && isReady(brief) && /estimasi|estimate|hitung|berapa|biaya|cost|harga/i.test(text)) {
    return { section: "estimasi", card: estimateCard(brief, lang), text: id ? "Ini perkiraan awalnya." : "Here is a first estimate." };
  }

  return conceptReply(text, lang);
}

/** Pertanyaan balik kalau jenis bangunan atau luasnya belum disebut. Null kalau tidak ada yang perlu ditanyakan. */
export function askMissing(turns: Turn[], lang: Lang): Answer | null {
  const id = lang === "id";
  if (!talksSizing(turns.at(-1)?.text ?? "")) return null;
  const brief = briefFromTurns(turns);
  if (brief.area && !brief.kind) {
    return {
      section: "estimasi",
      text: `${id ? `Luas ${brief.area} m² untuk bangunan apa?` : `What kind of building is the ${brief.area} m² for?`}\n${kinds.map((kind) => `• ${kindInfo[kind].name[lang]}`).join("\n")}`,
    };
  }
  if (brief.kind && !brief.area) {
    return {
      section: "estimasi",
      text: id ? `Berapa luas ${kindInfo[brief.kind].name.id.toLowerCase()} yang direncanakan? Contoh: "200 m2" atau "10 x 15".` : `What floor area do you have in mind? For example "200 m2" or "10 x 15".`,
    };
  }
  return null;
}

/** Jawaban tanpa model bahasa: hasil hitung mesin, pertanyaan balik, atau jawaban kata kunci. */
export function localAnswer(turns: Turn[], lang: Lang): Answer {
  return engineAnswer(turns, lang) ?? askMissing(turns, lang) ?? quickReply(turns.at(-1)?.text ?? "", lang);
}
