import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { faqs, promises, steps, testimonials } from "../src/data/content.ts";
import { projectTypes, projects, stats, typeNames } from "../src/data/projects.ts";
import { services } from "../src/data/services.ts";
import { site } from "../src/data/site.ts";
import { tracked } from "../src/data/tracker.ts";
import { addons, gradeInfo, kindInfo, kinds, regions, terms } from "../src/lib/estimate.ts";

const root = new URL("..", import.meta.url).pathname;

/** Setiap teks dua bahasa harus terisi di kedua bahasanya. */
function checkTexts(value: unknown, path: string): number {
  if (Array.isArray(value)) return value.reduce<number>((sum, item, index) => sum + checkTexts(item, `${path}[${index}]`), 0);
  if (!value || typeof value !== "object") return 0;
  const record = value as Record<string, unknown>;
  if (typeof record.id === "string" && typeof record.en === "string" && Object.keys(record).length === 2) {
    assert.ok(record.id.trim().length > 0, `${path}: teks Indonesia kosong`);
    assert.ok(record.en.trim().length > 0, `${path}: teks Inggris kosong`);
    return 1;
  }
  return Object.entries(record).reduce((sum, [key, item]) => sum + checkTexts(item, `${path}.${key}`), 0);
}

test("semua isi tersedia dalam bahasa Indonesia dan Inggris", () => {
  const count = checkTexts({ faqs, promises, steps, testimonials, projects, stats, typeNames, services, tracked, addons, gradeInfo, kindInfo, regions, terms, site }, "data");
  assert.ok(count > 250, `hanya ${count} teks yang terperiksa`);
});

test("daftar proyek: id unik, jenis sah, dan foto tersedia", () => {
  assert.equal(new Set(projects.map((item) => item.id)).size, projects.length);
  for (const project of projects) {
    assert.ok(projectTypes.includes(project.type), project.id);
    assert.ok(project.area > 0 && project.weeks > 0 && project.floors > 0, project.id);
    assert.ok(project.year >= site.since && project.year <= 2027, project.id);
    if (project.image) assert.ok(existsSync(`${root}public${project.image.src}`), `${project.id}: ${project.image.src}`);
    if (project.status === "selesai") assert.equal(project.track, undefined, project.id);
  }
  assert.equal(projects.filter((item) => item.image).length, 4);
  for (const type of projectTypes) assert.ok(projects.some((item) => item.type === type), type);
});

test("layanan mengarah ke jenis pekerjaan yang ada di kalkulator", () => {
  assert.equal(new Set(services.map((item) => item.id)).size, services.length);
  for (const service of services) if (service.kind) assert.ok((kinds as readonly string[]).includes(service.kind), service.id);
});

test("pertanyaan umum punya id unik", () => {
  assert.equal(new Set(faqs.map((item) => item.id)).size, faqs.length);
  assert.equal(steps.length, 6);
});

test("mode demo: tanpa nomor WhatsApp dan alamat surel contoh", () => {
  assert.equal(site.official, false);
  assert.equal(site.whatsapp, "");
  assert.ok(site.email.endsWith(".example"));
  assert.ok(site.studio.url.includes("ref=sangga-wastu"));
});

test("berkas media yang dipakai halaman tersedia", () => {
  const files = new Set(readdirSync(`${root}public/media`));
  const sources = ["src/components", "src/app"].flatMap((dir) => readdirSync(`${root}${dir}`).filter((name) => /\.(tsx|css)$/.test(name)).map((name) => readFileSync(`${root}${dir}/${name}`, "utf8")));
  const used = new Set(sources.flatMap((text) => Array.from(text.matchAll(/\/media\/([a-z0-9-]+\.(?:webp|png|jpg))/g), (match) => match[1]!)));
  assert.ok(used.size >= 12, `hanya ${used.size} berkas yang terbaca`);
  for (const name of used) assert.ok(files.has(name), name);
});
