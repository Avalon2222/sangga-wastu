import { findTracked } from "../../data/tracker.ts";
import { readCode } from "../track.ts";
import type { Lang } from "../types.ts";
import { facts, systemPrompt } from "./knowledge.ts";
import { cardText, cleanBrief, estimateCard, isReady, trackCard } from "./plan.ts";
import { sections } from "./quick.ts";
import { briefFromTurns, localAnswer } from "./reply.ts";
import type { Answer, Turn } from "./reply.ts";

const API_URL = process.env.CHAT_API_URL || "https://api.groq.com/openai/v1/chat/completions";

/** Dicoba berurutan. Kuota dihitung per model, jadi tiap model menambah kapasitas. */
const MODELS: { id: string; extra: Record<string, unknown> }[] = [
  { id: "openai/gpt-oss-120b", extra: { reasoning_effort: "low" } },
  { id: "openai/gpt-oss-20b", extra: { reasoning_effort: "low" } },
  { id: "qwen/qwen3.8-27b", extra: { reasoning_effort: "none" } },
];

const DEADLINE_MS = 20_000;
const PER_CALL_MS = 11_000;

const replySchema = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "section", "brief", "code"],
  properties: {
    reply: { type: "string" },
    section: { type: "string", enum: ["", ...sections] },
    brief: {
      type: "object",
      additionalProperties: false,
      required: ["kind", "area", "floors", "grade", "region"],
      properties: {
        kind: { type: "string", enum: ["", "rumah", "ruko", "kantor", "gudang", "renovasi", "interior"] },
        area: { type: "integer" },
        floors: { type: "integer" },
        grade: { type: "string", enum: ["", "standar", "menengah", "premium"] },
        region: { type: "string", enum: ["", "jabodetabek", "bandung", "jateng", "surabaya", "bali", "luar-jawa"] },
      },
    },
    code: { type: "string" },
  },
} as const;

/** Semua nominal rupiah di sebuah teks: "Rp5,2 juta", "1,25 miliar", "Rp4.697.000.000", "Rp7.2 million". */
export function amountsIn(text: string): number[] {
  const found: number[] = [];
  const pattern = /(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)\s*(miliar|milyar|billion|bn|juta|jt|million|mio|ribu|rb|thousand)(?![a-z])|rp\.?\s*(\d{1,3}(?:[.,]\d{3})+|\d+)/gi;
  for (const match of text.matchAll(pattern)) {
    if (match[3]) {
      found.push(Number(match[3].replace(/[.,]/g, "")));
      continue;
    }
    const raw = match[1]!;
    const value = /^\d{1,3}([.,]\d{3})+$/.test(raw) ? Number(raw.replace(/[.,]/g, "")) : Number(raw.replace(",", "."));
    const unit = match[2]!.toLowerCase();
    const scale = /^(miliar|milyar|billion|bn)$/.test(unit) ? 1e9 : /^(juta|jt|million|mio)$/.test(unit) ? 1e6 : 1e3;
    found.push(value * scale);
  }
  return found;
}

const near = (a: number, b: number) => Math.abs(a - b) <= Math.max(a, b) * 0.011;

/** Memeriksa keluaran model. Null berarti jawabannya tidak layak tampil. */
export function readModelReply(content: string, turns: Turn[], lang: Lang): Answer | null {
  let parsed: { reply?: unknown; section?: unknown; brief?: unknown; code?: unknown };
  try {
    parsed = JSON.parse(content);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed.reply !== "string") return null;
  const text = parsed.reply.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/\*\*|^#+\s*/gm, "").replace(/\n{2,}/g, "\n").trim().slice(0, 1200);
  if (!text) return null;

  const userText = turns.filter((turn) => turn.role === "user").map((turn) => turn.text).join("\n");
  let card: Answer["card"];
  const code = typeof parsed.code === "string" ? readCode(parsed.code) : null;
  // Kode hanya dipakai kalau memang ditulis pengunjung, bukan tebakan model.
  if (code && readCode(userText) === code) {
    const project = findTracked(code);
    if (!project) return localAnswer(turns, lang);
    card = trackCard(project, lang);
  } else {
    // Angka dari model hanya dipakai kalau pengunjung memang menyebutnya; sisanya dibaca ulang dari obrolan.
    const said = briefFromTurns(turns);
    const guess = cleanBrief(parsed.brief);
    const brief = { ...said, kind: said.kind ?? guess.kind, grade: said.grade ?? guess.grade, region: said.region ?? guess.region };
    if (guess.area && !said.area && new RegExp(`(^|[^\\d.,])${guess.area}(?![\\d.,])`).test(userText)) brief.area = guess.area;
    if (guess.floors && !said.floors && new RegExp(`(^|[^\\d.,])${guess.floors}(?![\\d.,])`).test(userText)) brief.floors = guess.floors;
    if (isReady(brief)) card = estimateCard(brief, lang);
  }

  const known = [...amountsIn(facts()), ...amountsIn(userText), ...(card ? amountsIn(cardText(card)) : [])];
  if (amountsIn(text).some((amount) => !known.some((item) => near(item, amount)))) return null;

  const section = sections.find((item) => item === parsed.section);
  if (card) return { text, card, section: card.action.type === "track" ? "pantau" : "estimasi" };
  return { text, ...(section ? { section } : {}) };
}

/** Model yang kena batas kuota diistirahatkan sampai batasnya pulih. */
const restingUntil = new Map<string, number>();

/** Satu permintaan per pesan. Kalau semua model gagal, jawaban lokal yang dipakai. */
export async function answer(turns: Turn[], lang: Lang, key: string | undefined): Promise<Answer & { mode: "ai" | "quick" }> {
  const log: string[] = [];
  const deadline = Date.now() + DEADLINE_MS;
  const messages = [{ role: "system", content: systemPrompt(lang) }, ...turns.map((turn) => ({ role: turn.role, content: turn.text }))];

  for (const model of key ? MODELS : []) {
    const remaining = deadline - Date.now();
    if (remaining < 1500) break;
    if ((restingUntil.get(model.id) ?? 0) > Date.now()) {
      log.push(`${model.id}=resting`);
      continue;
    }
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: model.id,
          temperature: 0.3,
          max_completion_tokens: 700,
          messages,
          response_format: { type: "json_schema", json_schema: { name: "sangga_reply", strict: true, schema: replySchema } },
          ...model.extra,
        }),
        signal: AbortSignal.timeout(Math.min(PER_CALL_MS, remaining)),
      });
      if (!response.ok) {
        log.push(`${model.id}=${response.status}`);
        if (response.status === 429) restingUntil.set(model.id, Date.now() + Math.min(60, Math.max(5, Number(response.headers.get("retry-after")) || 20)) * 1000);
        if (response.status === 401 || response.status === 403) break;
        continue;
      }
      const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
      const result = readModelReply(data.choices?.[0]?.message?.content ?? "", turns, lang);
      log.push(`${model.id}=${result ? "ok" : "rejected"}`);
      if (result) {
        console.log(`[chat] ai ${log.join(" ")}`);
        return { mode: "ai", ...result };
      }
    } catch (error) {
      log.push(`${model.id}=${error instanceof Error ? error.name : "error"}`);
    }
  }
  console.log(`[chat] quick ${log.join(" ")}`);
  return { mode: "quick", ...localAnswer(turns, lang) };
}
