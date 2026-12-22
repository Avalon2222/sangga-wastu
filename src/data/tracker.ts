import type { Tracked } from "../lib/track.ts";
import type { Text } from "../lib/types.ts";

/** Tanggal pembuatan data contoh. Dipakai sebagai keterangan "data per". */
export const dataDate = "2026-12-21";

const payments = (last: Text) => [
  { name: { id: "Uang muka", en: "Down payment" }, share: 20, atProgress: 0 },
  { name: { id: "Termin 2", en: "Stage 2" }, share: 30, atProgress: 30 },
  { name: { id: "Termin 3", en: "Stage 3" }, share: 25, atProgress: 65 },
  { name: last, share: 20, atProgress: 100 },
  { name: { id: "Retensi", en: "Retention" }, share: 5, atProgress: 101 },
];

export const tracked: Tracked[] = [
  {
    code: "SW-2417",
    projectId: "rumah-cipete",
    name: "Rumah Selasar",
    place: "Cipete, Jakarta Selatan",
    client: { id: "Keluarga R.", en: "The R. family" },
    contract: 4_697_000_000,
    start: "2026-07-13",
    weeks: 38,
    now: 23,
    drift: [
      [6, 0.6],
      [12, -1.2],
      [17, 1.4],
      [23, 3.1],
    ],
    manager: "Ir. Bagas Pranata",
    site: "Dimas Hartanto",
    crew: 34,
    safeDays: 161,
    rainDays: 6,
    milestones: [
      { name: { id: "Pondasi selesai", en: "Foundations complete" }, week: 5 },
      { name: { id: "Struktur lantai 1", en: "Ground floor structure" }, week: 10 },
      { name: { id: "Struktur lantai 2 & atap", en: "First floor structure & roof" }, week: 17 },
      { name: { id: "Dinding & kusen terpasang", en: "Walls & frames installed" }, week: 22 },
      { name: { id: "MEP & plafon", en: "MEP & ceilings" }, week: 27 },
      { name: { id: "Finishing & interior", en: "Finishes & interiors" }, week: 34 },
      { name: { id: "Serah terima", en: "Handover" }, week: 38 },
    ],
    payments: payments({ id: "Termin 4", en: "Stage 4" }),
    log: [
      {
        week: 23,
        tone: "good",
        title: { id: "Kisi kayu ulin lantai 2 terpasang", en: "First-floor ironwood screens installed" },
        body: { id: "Pemasangan selesai dua hari lebih cepat. Tim plafon mulai masuk dari sayap timur.", en: "Installation finished two days early. The ceiling crew has started in the east wing." },
      },
      {
        week: 22,
        tone: "info",
        title: { id: "Uji rendam dak atap lolos", en: "Roof slab flood test passed" },
        body: { id: "Direndam 3 × 24 jam tanpa rembesan. Lapisan waterproofing dilanjutkan dengan screed pelindung.", en: "Flooded for 72 hours with no seepage. The membrane is now being covered with a protective screed." },
      },
      {
        week: 21,
        tone: "warn",
        title: { id: "Hujan lebat, pengecoran carport digeser", en: "Heavy rain, carport pour moved" },
        body: { id: "Pengecoran digeser dua hari. Tidak berdampak pada jalur kritis karena pekerjaan dalam ruang tetap berjalan.", en: "The pour moved by two days. No effect on the critical path, as indoor work carried on." },
      },
      {
        week: 20,
        tone: "info",
        title: { id: "Kusen pintu pivot utama tiba di lokasi", en: "Main pivot door frame delivered" },
        body: { id: "Daun pintu jati 1,5 × 3 m disimpan di ruang kering sampai pekerjaan basah selesai.", en: "The 1.5 × 3 m teak leaf is stored in a dry room until wet trades finish." },
      },
    ],
    next: [
      { id: "Rangka plafon dan instalasi lampu lantai 2", en: "Ceiling framing and lighting on the first floor" },
      { id: "Pasang granit lantai 1", en: "Ground floor granite laying" },
      { id: "Pemilihan warna cat akhir bersama pemilik (Kamis)", en: "Final paint selection with the owner (Thursday)" },
    ],
  },
  {
    code: "SW-2502",
    projectId: "menara-arunika",
    name: "Menara Arunika",
    place: "TB Simatupang, Jakarta Selatan",
    client: { id: "PT Arunika Daya Persada", en: "PT Arunika Daya Persada" },
    contract: 68_400_000_000,
    start: "2026-03-09",
    weeks: 61,
    now: 41,
    drift: [
      [10, 0.8],
      [22, -0.6],
      [32, -2.4],
      [41, -3.6],
    ],
    manager: "Ir. Laksmi Wirawan, M.T.",
    site: "Rendra Kusumo",
    crew: 126,
    safeDays: 287,
    rainDays: 14,
    milestones: [
      { name: { id: "Pondasi bored pile", en: "Bored pile foundations" }, week: 9 },
      { name: { id: "Basemen & podium", en: "Basement & podium" }, week: 18 },
      { name: { id: "Struktur lantai 6", en: "Structure to level 6" }, week: 27 },
      { name: { id: "Topping off lantai 12", en: "Topping out at level 12" }, week: 36 },
      { name: { id: "Fasad tertutup", en: "Facade enclosed" }, week: 46 },
      { name: { id: "Uji coba MEP & lift", en: "MEP & lift commissioning" }, week: 55 },
      { name: { id: "SLF & serah terima", en: "SLF & handover" }, week: 61 },
    ],
    payments: payments({ id: "Termin 4", en: "Stage 4" }),
    log: [
      {
        week: 41,
        tone: "warn",
        title: { id: "Pengiriman panel kaca terlambat 9 hari", en: "Glass panels running 9 days late" },
        body: { id: "Pabrik menambah satu lini produksi. Tim fasad dialihkan ke sisi barat yang materialnya sudah lengkap.", en: "The factory has added a production line. The facade crew moved to the west side, where materials are complete." },
      },
      {
        week: 40,
        tone: "info",
        title: { id: "Rencana percepatan disetujui", en: "Recovery plan approved" },
        body: { id: "Pemasangan fasad ditambah satu regu dan lembur Sabtu. Target kembali ke jadwal pada minggu 49.", en: "One more facade crew plus Saturday shifts. The target is to be back on programme by week 49." },
      },
      {
        week: 39,
        tone: "good",
        title: { id: "Lift 1 dan 2 selesai dirakit", en: "Lifts 1 and 2 assembled" },
        body: { id: "Dua dari empat lift siap diuji beban. Lift barang dipakai untuk angkut material finishing.", en: "Two of four lifts are ready for load testing. The goods lift now carries finishing materials." },
      },
      {
        week: 38,
        tone: "info",
        title: { id: "Uji tekan pipa sprinkler lantai 1–8", en: "Sprinkler pressure test, levels 1–8" },
        body: { id: "Tekanan 12 bar bertahan 2 jam tanpa penurunan. Lantai 9–12 dijadwalkan minggu 43.", en: "Held 12 bar for two hours with no drop. Levels 9–12 are scheduled for week 43." },
      },
    ],
    next: [
      { id: "Pasang panel kaca sisi barat lantai 7–10", en: "Install west glass panels, levels 7–10" },
      { id: "Tarik kabel feeder ke panel lantai 9–12", en: "Pull feeder cables to panels on levels 9–12" },
      { id: "Rapat koordinasi percepatan (Selasa)", en: "Recovery coordination meeting (Tuesday)" },
    ],
  },
  {
    code: "SW-2509",
    projectId: "renovasi-tebet",
    name: "Rumah Tebet",
    place: "Tebet, Jakarta Selatan",
    client: { id: "Keluarga S.", en: "The S. family" },
    contract: 921_000_000,
    start: "2026-11-09",
    weeks: 16,
    now: 6,
    drift: [
      [3, 0.4],
      [6, 0.2],
    ],
    manager: "Ir. Bagas Pranata",
    site: "Yoga Prasetya",
    crew: 14,
    safeDays: 42,
    rainDays: 2,
    milestones: [
      { name: { id: "Bongkaran & proteksi", en: "Demolition & protection" }, week: 2 },
      { name: { id: "Perkuatan kolom", en: "Column strengthening" }, week: 5 },
      { name: { id: "Struktur lantai 2", en: "First floor structure" }, week: 8 },
      { name: { id: "Atap & fasad baru", en: "New roof & facade" }, week: 11 },
      { name: { id: "Finishing", en: "Finishes" }, week: 15 },
      { name: { id: "Serah terima", en: "Handover" }, week: 16 },
    ],
    payments: payments({ id: "Termin 4", en: "Stage 4" }),
    log: [
      {
        week: 6,
        tone: "info",
        title: { id: "Bekisting balok lantai 2 terpasang", en: "First-floor beam formwork in place" },
        body: { id: "Pembesian diperiksa pengawas hari Rabu, pengecoran dijadwalkan Sabtu pagi.", en: "Rebar inspection on Wednesday; the pour is booked for Saturday morning." },
      },
      {
        week: 5,
        tone: "good",
        title: { id: "Jaket beton 8 kolom selesai", en: "Concrete jackets on 8 columns complete" },
        body: { id: "Hasil uji kuat tekan 7 hari: 24,1 MPa, di atas target 21 MPa.", en: "Seven-day compressive strength: 24.1 MPa against a 21 MPa target." },
      },
      {
        week: 4,
        tone: "info",
        title: { id: "Area tinggal dipisah dari area kerja", en: "Living area separated from the work area" },
        body: { id: "Partisi sementara dan pintu debu terpasang. Jam kerja 08.00–17.00, tanpa pekerjaan bising di hari Minggu.", en: "Temporary partitions and a dust door are up. Working hours are 08:00–17:00, with no noisy work on Sundays." },
      },
    ],
    next: [
      { id: "Pengecoran balok dan pelat lantai 2", en: "Pour first-floor beams and slab" },
      { id: "Pesan rangka atap baja ringan", en: "Order the light-steel roof frame" },
      { id: "Persetujuan contoh keramik kamar mandi", en: "Approve bathroom tile samples" },
    ],
  },
];

export const trackedCodes = tracked.map((item) => item.code);

export function findTracked(code: string | null | undefined) {
  return tracked.find((item) => item.code === code) ?? null;
}
