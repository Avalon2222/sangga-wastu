import assert from "node:assert/strict";
import { test } from "node:test";
import type { EstimateInput } from "../src/lib/estimate.ts";
import { addonIds, areaForBudget, durationWeeks, estimate, fromQuery, grades, kindInfo, kinds, normalize, regionIds, terms, toQuery } from "../src/lib/estimate.ts";

const house: EstimateInput = { kind: "rumah", area: 200, floors: 2, grade: "menengah", region: "jabodetabek", addons: [] };

test("masukan kosong atau di luar batas dirapikan ke nilai yang sah", () => {
  assert.deepEqual(normalize({}), { kind: "rumah", area: 150, floors: 1, grade: "menengah", region: "jabodetabek", addons: [] });
  assert.equal(normalize({ kind: "rumah", area: 5 }).area, kindInfo.rumah.minArea);
  assert.equal(normalize({ kind: "rumah", floors: 99 }).floors, kindInfo.rumah.maxFloors);
  assert.equal(normalize({ kind: "gudang", area: 99_999_999 }).area, kindInfo.gudang.maxArea);
  assert.equal(normalize({ kind: "gudang", floors: 9 }).floors, 1);
});

test("rincian biaya dan termin selalu berjumlah sama dengan totalnya", () => {
  for (const kind of kinds) {
    for (const grade of grades) {
      const result = estimate({ kind, grade, area: kindInfo[kind].minArea * 3, floors: 2, region: "jabodetabek", addons: [...addonIds] });
      assert.equal(result.breakdown.reduce((sum, item) => sum + item.share, 0), 100, `${kind} ${grade}: porsi rincian`);
      assert.ok(Math.abs(result.breakdown.reduce((sum, item) => sum + item.amount, 0) - result.build) <= 1_000_000, `${kind} ${grade}: jumlah rincian`);
      assert.ok(Math.abs(result.terms.reduce((sum, item) => sum + item.amount, 0) - result.total) <= 1_000_000, `${kind} ${grade}: jumlah termin`);
      assert.ok(result.low < result.total && result.total < result.high, `${kind} ${grade}: rentang`);
      assert.ok(result.weeks >= 4, `${kind} ${grade}: durasi`);
    }
  }
  assert.equal(terms.reduce((sum, item) => sum + item.share, 0), 100);
});

test("angka contoh di halaman cocok dengan mesin hitung", () => {
  const selasar = estimate({ kind: "rumah", area: 420, floors: 2, grade: "premium", region: "jabodetabek", addons: [] });
  assert.equal(selasar.total, 4_697_000_000);
  assert.equal(selasar.weeks, 38);
  const start = estimate(house);
  assert.equal(start.weeks, 28);
  assert.ok(start.low >= 1_400_000_000 && start.high <= 1_700_000_000);
  assert.equal(durationWeeks("kantor", 9600, 12), 61);
  assert.equal(durationWeeks("renovasi", 185, 2), 16);
});

test("biaya naik mengikuti luas, spesifikasi, dan pekerjaan tambahan", () => {
  assert.ok(estimate({ ...house, area: 260 }).total > estimate(house).total);
  assert.ok(estimate({ ...house, grade: "standar" }).perM2 < estimate(house).perM2);
  assert.ok(estimate({ ...house, grade: "premium" }).perM2 > estimate(house).perM2);
  const withPool = estimate({ ...house, addons: ["kolam"] });
  assert.equal(withPool.addons.length, 1);
  assert.equal(withPool.total - withPool.build, withPool.addons[0]!.amount);
  assert.equal(estimate(house).total, estimate(house).build);
});

test("indeks wilayah: Bali paling tinggi, Jawa Tengah dan DIY paling rendah", () => {
  const totals = Object.fromEntries(regionIds.map((region) => [region, estimate({ ...house, region }).total]));
  const sorted = [...regionIds].sort((a, b) => totals[a]! - totals[b]!);
  assert.ok(totals.bali! > totals.jabodetabek!);
  assert.ok(totals[sorted[0]!]! < totals.jabodetabek!);
  assert.equal(new Set(Object.values(totals)).size, regionIds.length);
});

test("luas dari anggaran tidak pernah melewati anggarannya", () => {
  const budget = 1_500_000_000;
  const areas = areaForBudget(budget, "rumah", 2, "jabodetabek");
  assert.deepEqual(areas, { standar: 268, menengah: 192, premium: 131 });
  for (const grade of grades) {
    assert.ok(estimate({ ...house, grade, area: areas[grade] }).total <= budget, grade);
    assert.ok(estimate({ ...house, grade, area: areas[grade] + 6 }).total > budget, `${grade} + 6 m²`);
  }
  assert.equal(areaForBudget(10_000_000, "rumah", 2, "jabodetabek").premium, 0);
});

test("tautan estimasi bisa dibaca kembali persis sama", () => {
  const input = normalize({ kind: "ruko", area: 300, floors: 3, grade: "premium", region: "bali", addons: ["izin", "surya"] });
  assert.deepEqual(fromQuery(new URLSearchParams(toQuery(input))), input);
  assert.equal(fromQuery(new URLSearchParams("x=1")), null);
  assert.deepEqual(normalize(fromQuery(new URLSearchParams("jenis=istana&luas=abc&lantai=2")) ?? {}).kind, "rumah");
});
