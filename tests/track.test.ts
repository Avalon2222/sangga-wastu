import assert from "node:assert/strict";
import { test } from "node:test";
import { projects } from "../src/data/projects.ts";
import { findTracked, tracked, trackedCodes } from "../src/data/tracker.ts";
import { estimate } from "../src/lib/estimate.ts";
import { actual, planned, readCode, snapshot } from "../src/lib/track.ts";

test("kurva rencana mulai dari 0, berakhir di 100, dan tidak pernah turun", () => {
  for (const weeks of [8, 16, 38, 61]) {
    assert.equal(planned(0, weeks), 0);
    assert.equal(planned(weeks, weeks), 100);
    assert.equal(planned(weeks / 2, weeks), 50);
    for (let week = 1; week <= weeks; week++) assert.ok(planned(week, weeks) >= planned(week - 1, weeks));
  }
});

test("realisasi tiap proyek contoh masuk akal dari minggu ke minggu", () => {
  for (const project of tracked) {
    for (let week = 1; week <= project.now; week++) {
      const value = actual(week, project);
      assert.ok(value >= 0 && value <= 100, `${project.code} minggu ${week}`);
      assert.ok(value >= actual(week - 1, project) - 0.05, `${project.code} turun di minggu ${week}`);
    }
  }
});

test("ringkasan proyek: status, perkiraan selesai, dan termin", () => {
  const selasar = snapshot(findTracked("SW-2417")!);
  assert.equal(selasar.health, "ahead");
  assert.ok(selasar.gap > 0 && selasar.forecast < 38);
  const arunika = snapshot(findTracked("SW-2502")!);
  assert.equal(arunika.health, "watch");
  assert.ok(arunika.gap < 0 && arunika.forecast > 61);
  assert.equal(snapshot(findTracked("SW-2509")!).health, "on-track");

  for (const project of tracked) {
    const view = snapshot(project);
    assert.equal(view.week, project.now);
    assert.equal(view.series.length, project.weeks + 1);
    assert.equal(view.series[project.now]!.real, view.real);
    assert.equal(view.series[project.now + 1]?.real ?? null, null);
    assert.equal(view.payments.reduce((sum, item) => sum + item.share, 0), 100);
    assert.equal(view.payments.filter((item) => item.state === "due").length, 1, `${project.code}: satu termin berikutnya`);
    for (const item of view.payments) if (item.state === "paid") assert.ok(item.atProgress <= view.real, `${project.code}: ${item.name.id}`);
    assert.ok(view.milestones.some((item) => item.state === "now"), `${project.code}: tonggak yang sedang dikerjakan`);
  }
});

test("kode pantau dibaca dari tulisan bebas", () => {
  assert.equal(readCode("cek progres SW-2502"), "SW-2502");
  assert.equal(readCode("sw 2417 dong"), "SW-2417");
  assert.equal(readCode("SW2417"), "SW-2417");
  assert.equal(readCode("halo"), null);
  assert.equal(readCode("rumah 2417 m2"), null);
  assert.equal(findTracked(readCode("kode saya sw-9999")), null);
});

test("proyek di dasbor sama dengan yang ada di daftar proyek", () => {
  assert.deepEqual(projects.filter((item) => item.track).map((item) => item.track).sort(), [...trackedCodes].sort());
  for (const item of tracked) {
    const project = projects.find((entry) => entry.id === item.projectId);
    assert.ok(project, item.code);
    assert.equal(project.track, item.code);
    assert.equal(project.name, item.name);
    assert.equal(project.weeks, item.weeks);
    assert.equal(project.status, "berjalan");
    assert.ok(item.now > 0 && item.now < item.weeks);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(item.start));
  }
  // Nilai kontrak rumah contoh sama dengan hasil kalkulator untuk ukuran yang sama.
  assert.equal(findTracked("SW-2417")!.contract, estimate({ kind: "rumah", area: 420, floors: 2, grade: "premium", region: "jabodetabek", addons: [] }).total);
});
