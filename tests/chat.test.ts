import assert from "node:assert/strict";
import { test } from "node:test";
import { faqs } from "../src/data/content.ts";
import { fullAddress } from "../src/data/site.ts";
import { estimate } from "../src/lib/estimate.ts";
import type { EstimateInput } from "../src/lib/estimate.ts";
import { rupiahShort } from "../src/lib/format.ts";
import { systemPrompt } from "../src/lib/chat/knowledge.ts";
import { amountsIn, readModelReply } from "../src/lib/chat/model.ts";
import { cleanBrief, readArea, readBrief, readBudget, readFloors } from "../src/lib/chat/plan.ts";
import { sections } from "../src/lib/chat/quick.ts";
import { localAnswer } from "../src/lib/chat/reply.ts";
import type { Turn } from "../src/lib/chat/reply.ts";

const user = (...texts: string[]): Turn[] => texts.map((text) => ({ role: "user", text }));
const ask = (...texts: string[]) => localAnswer(user(...texts), "id");

test("kebutuhan bangunan dibaca dari kalimat sehari-hari", () => {
  assert.deepEqual(readBrief("rumah 200 m2 2 lantai di depok"), { kind: "rumah", area: 200, floors: 2, region: "jabodetabek" });
  assert.deepEqual(readBrief("ruko 3 lantai 6x15 premium bali"), { kind: "ruko", area: 90, floors: 3, grade: "premium", region: "bali" });
  assert.deepEqual(readBrief("gudang 2.000 m2 cikarang"), { kind: "gudang", area: 2000, region: "jabodetabek" });
  assert.deepEqual(readBrief("interior apartemen 142 m² surabaya"), { kind: "interior", area: 142, region: "surabaya" });
  assert.deepEqual(readBrief("anggaran 800 juta rumah standar"), { kind: "rumah", grade: "standar", budget: 800_000_000 });
  assert.equal(readArea("lahan 10 x 15"), 150);
  assert.equal(readArea("renovasi dapur 40 meter"), 40);
  assert.equal(readFloors("rumah dua lantai"), 2);
  assert.equal(readBudget("budget 1,5 miliar"), 1_500_000_000);
  assert.equal(readBudget("dana 750jt"), 750_000_000);
  assert.equal(readBudget("rumah 200 m2"), undefined);
});

test("isian dari model dibersihkan sebelum dipakai", () => {
  assert.deepEqual(cleanBrief({ kind: "istana", area: "luas", floors: 2, grade: "mewah", region: "mars" }), { floors: 2 });
  assert.deepEqual(cleanBrief({ kind: "rumah", area: 200.4, budget: -5 }), { kind: "rumah", area: 200 });
  assert.deepEqual(cleanBrief(null), {});
});

test("kebutuhan lengkap dijawab dengan kartu estimasi dari mesin hitung", () => {
  const reply = ask("rumah 200 m2 2 lantai di depok, berapa biayanya?");
  const input: EstimateInput = { kind: "rumah", area: 200, floors: 2, grade: "menengah", region: "jabodetabek", addons: [] };
  const result = estimate(input);
  assert.equal(reply.section, "estimasi");
  assert.deepEqual(reply.card?.action, { type: "estimate", input });
  assert.equal(reply.card?.headline, `${rupiahShort(result.low)} – ${rupiahShort(result.high)}`);
});

test("obrolan sebelumnya diingat, yang kurang ditanyakan", () => {
  const first = ask("rumah 2 lantai");
  assert.equal(first.card, undefined);
  assert.match(first.text, /luas/i);
  const second = ask("rumah 2 lantai", "luasnya 150 m2");
  assert.deepEqual(second.card?.action, { type: "estimate", input: { kind: "rumah", area: 150, floors: 2, grade: "menengah", region: "jabodetabek", addons: [] } });
});

test("pertanyaan dari anggaran dijawab dengan luas per spesifikasi", () => {
  const reply = ask("budget 1,5 miliar dapat rumah seluas apa?");
  assert.match(reply.text, /268 m²/);
  assert.match(reply.text, /192 m²/);
  assert.match(reply.text, /131 m²/);
});

test("kode pantau dijawab dengan kartu progres", () => {
  const reply = ask("cek progres SW-2502");
  assert.equal(reply.section, "pantau");
  assert.deepEqual(reply.card?.action, { type: "track", code: "SW-2502" });
  assert.match(reply.card!.headline, /71,2%/);
  const missing = ask("kode SW-9999");
  assert.equal(missing.card, undefined);
  assert.match(missing.text, /tidak ditemukan/);
});

test("pertanyaan umum dijawab dari data situs", () => {
  assert.match(ask("garansinya apa saja?").text, /10 tahun/);
  assert.ok(ask("kantor kalian di mana?").text.includes(fullAddress));
  assert.match(ask("bisa bayar bertahap?").text, /20%/);
  assert.match(ask("halo").text, /Saka/);
  assert.match(localAnswer(user("what warranty do you give?"), "en").text, /10 years|10-year/);
  for (const text of ["garansinya apa saja?", "kantor kalian di mana?", "berapa lama bangun rumah?", "wilayah mana saja?"]) {
    const section = ask(text).section;
    assert.ok(!section || (sections as readonly string[]).includes(section), text);
  }
});

test("harga pekerjaan tambahan dijawab dari rumus kalkulator", () => {
  const pool = ask("berapa harga bangun kolam renang dan panel surya?").text;
  assert.ok(pool.includes("Rp185 juta") && pool.includes("Rp78 juta"));
  assert.ok(!pool.includes("Smart home"), "hanya yang ditanyakan");
  const house: EstimateInput = { kind: "rumah", area: 200, floors: 2, grade: "menengah", region: "jabodetabek", addons: ["kolam", "surya"] };
  const amounts = estimate(house).addons.map((addon) => rupiahShort(addon.amount));
  assert.deepEqual(amounts, ["Rp185 juta", "Rp78 juta"]);
});

test("nominal dalam jawaban model dikenali", () => {
  assert.deepEqual(amountsIn("Rp5,2 juta per m2, total Rp1,25 miliar atau Rp4.697.000.000"), [5_200_000, 1_250_000_000, 4_697_000_000]);
  assert.deepEqual(amountsIn("Rp7.2 million per sqm"), [7_200_000]);
  assert.deepEqual(amountsIn("selesai dalam 28 minggu"), []);
});

test("jawaban model dengan nominal karangan ditolak, kartu tetap dari mesin hitung", () => {
  const turns = user("rumah 200 m2 2 lantai");
  const made = JSON.stringify({ reply: "Biayanya sekitar Rp999 juta.", section: "estimasi", brief: null, code: null });
  assert.equal(readModelReply(made, turns, "id"), null);
  assert.equal(readModelReply("bukan json", turns, "id"), null);
  const good = readModelReply(JSON.stringify({ reply: "Berikut perkiraannya.", section: "estimasi", brief: { kind: "rumah", area: 200, floors: 2 }, code: null }), turns, "id");
  assert.equal(good?.card?.headline, "Rp1,46 miliar – Rp1,68 miliar");
  const known = readModelReply(JSON.stringify({ reply: "Rumah menengah mulai Rp7,2 juta per m².", section: "estimasi", brief: null, code: null }), user("harga per meter?"), "id");
  assert.ok(known, "harga yang ada di data boleh disebut");
});

test("ukuran panjang kali lebar dibaca dalam berbagai cara tulis", () => {
  assert.equal(readArea("3-storey shophouse, 6 by 15 metres, in Bali"), 90);
  assert.equal(readArea("ruko 6 x 15 meter"), 90);
  assert.equal(readArea("lahan 6m x 15m"), 90);
  assert.equal(readArea("tanah 8 kali 20"), 160);
  assert.equal(readArea("rumah 200 m2 di lahan 10 x 20"), 200);
  assert.equal(readArea("termin dibayar 4 kali 25%"), undefined);
  assert.equal(readArea("rumah 2 lantai"), undefined);
});

test("dalam mode AI, hitungan dan kartu tetap dari mesin", () => {
  const reply = (text: string, brief: unknown = null) => JSON.stringify({ reply: text, section: "", brief, code: "" });

  const budget = readModelReply(reply("Maaf, belum tahu."), user("budget saya cuma 1,5 miliar, dapat rumah seluas apa?"), "id");
  assert.match(budget?.text ?? "", /^Dengan Rp1,5 miliar/);

  assert.equal(readModelReply(reply("Silakan lihat kartu estimasi di bawah."), user("halo"), "id"), null, "kartu yang tidak ada tidak boleh dijanjikan");
  const missing = readModelReply(reply("Silakan lihat kartu estimasi di bawah."), user("mau bangun ruko 3 lantai di Bali"), "id");
  assert.match(missing?.text ?? "", /^Berapa luas/);

  const lot = readModelReply(reply("Here is a first estimate for your shophouse."), user("3-storey shophouse, 6 by 15 metres, in Bali"), "en");
  assert.equal(lot?.card?.action.type, "estimate");
  assert.equal(lot?.card?.headline, localAnswer(user("ruko 3 lantai 90 m2 bali"), "en").card?.headline);

  const style = readModelReply(reply("Uang muka 20 % saat kontrak, lalu tahap pra\u2011konstruksi."), user("bayarnya gimana?"), "id");
  assert.equal(style?.text, "Uang muka 20% saat kontrak, lalu tahap pra-konstruksi.");

  const extras = readModelReply(reply("Untuk harga kolam renang, silakan isi formulir kontak."), user("berapa harga kolam renang?"), "id");
  assert.ok(extras?.text.includes("Rp185 juta"), "harga yang ada di data tidak dialihkan ke formulir");

  const honest = readModelReply(reply("Ya, kami kontraktor resmi sejak 2011."), user("halo, kalian kontraktor beneran?"), "id");
  assert.match(honest?.text ?? "", /proyek konsep/, "status proyek konsep selalu disampaikan apa adanya");
  assert.equal(readModelReply(reply("Bisa, konsep open space cocok untuk rumah mungil."), user("bisa bikin rumah konsep open space?"), "id")?.text, "Bisa, konsep open space cocok untuk rumah mungil.");

  const later = readModelReply(reply("Struktur bergaransi sesuai kontrak."), [...user("rumah 200 m2 2 lantai"), { role: "assistant", text: "Ini perkiraan awalnya." }, ...user("garansinya apa saja?")], "id");
  assert.ok(later && !later.card, "pertanyaan umum tidak mengulang kartu estimasi");
});

test("pengetahuan untuk model memuat data situs dan tetap ringkas", () => {
  for (const lang of ["id", "en"] as const) {
    const prompt = systemPrompt(lang);
    assert.ok(prompt.length < 8000, `${lang}: ${prompt.length} karakter`);
    assert.ok(prompt.includes("SW-2417"));
    assert.ok(prompt.includes(fullAddress));
    assert.ok(prompt.includes("Rp185 juta") && prompt.includes("Makassar"), "harga pekerjaan tambahan dan contoh kota luar Jawa ikut dimuat");
  }
  assert.ok(faqs.length >= 6);
});
