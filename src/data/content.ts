import type { Text } from "../lib/types.ts";

export const steps: { name: Text; time: Text; body: Text; output: Text }[] = [
  {
    name: { id: "Konsultasi & survei", en: "Consultation & survey" },
    time: { id: "Minggu 1", en: "Week 1" },
    body: { id: "Kami datang ke lokasi, mengukur lahan, dan mendengarkan kebutuhan serta anggaran Anda. Tanpa biaya.", en: "We visit the site, measure the plot and listen to your needs and budget. Free of charge." },
    output: { id: "Catatan survei dan perkiraan biaya awal", en: "Survey notes and a first cost estimate" },
  },
  {
    name: { id: "Desain & RAB", en: "Design & costing" },
    time: { id: "Minggu 2–7", en: "Weeks 2–7" },
    body: { id: "Denah, tampak 3D, dan gambar kerja disusun bersama RAB terperinci, sampai tiap baris biaya bisa Anda periksa.", en: "Plans, 3D views and working drawings are developed alongside an itemised bill of quantities, so you can check every line." },
    output: { id: "Gambar kerja, RAB, jadwal", en: "Working drawings, bill of quantities, schedule" },
  },
  {
    name: { id: "Kontrak & izin", en: "Contract & permits" },
    time: { id: "Minggu 8–12", en: "Weeks 8–12" },
    body: { id: "Kontrak harga tetap ditandatangani. PBG kami urus, dan pekerjaan persiapan berjalan sambil menunggu izin terbit.", en: "A fixed-price contract is signed. We handle the PBG permit while preparatory works begin." },
    output: { id: "Kontrak, PBG, jadwal termin", en: "Contract, PBG, payment schedule" },
  },
  {
    name: { id: "Konstruksi", en: "Construction" },
    time: { id: "Sesuai jadwal", en: "Per schedule" },
    body: { id: "Satu manajer proyek menjadi penanggung jawab. Laporan dikirim tiap Jumat, dan progres bisa dipantau kapan saja dari dasbor.", en: "One project manager is accountable. Reports go out every Friday, and progress is visible on the dashboard at any time." },
    output: { id: "Laporan mingguan, uji mutu, kurva S", en: "Weekly reports, quality tests, S-curve" },
  },
  {
    name: { id: "Finishing & pemeriksaan", en: "Finishes & inspection" },
    time: { id: "4–8 minggu terakhir", en: "Final 4–8 weeks" },
    body: { id: "Setiap ruangan diperiksa bersama Anda memakai daftar periksa. Catatan perbaikan diselesaikan sebelum serah terima.", en: "Every room is inspected with you against a checklist. Snags are closed out before handover." },
    output: { id: "Daftar periksa dan berita acara", en: "Checklists and inspection record" },
  },
  {
    name: { id: "Serah terima & garansi", en: "Handover & warranty" },
    time: { id: "Hari H + 6 bulan", en: "Handover + 6 months" },
    body: { id: "Kunci, gambar terbangun, dan buku panduan rumah diserahkan. Masa pemeliharaan 6 bulan, garansi struktur 10 tahun.", en: "Keys, as-built drawings and a home manual are handed over. Six months of maintenance, ten years of structural warranty." },
    output: { id: "Kunci, as-built drawing, kartu garansi", en: "Keys, as-built drawings, warranty card" },
  },
];

export const promises: { title: Text; body: Text }[] = [
  {
    title: { id: "Harga tetap", en: "Fixed price" },
    body: { id: "Nilai kontrak tidak berubah selama gambar tidak berubah. Pekerjaan tambah-kurang selalu disetujui tertulis lebih dulu.", en: "The contract sum does not move unless the drawings do. Variations are always agreed in writing first." },
  },
  {
    title: { id: "Jadwal terbuka", en: "An open schedule" },
    body: { id: "Rencana dan realisasi ditampilkan berdampingan tiap minggu. Kalau terlambat, Anda tahu sebabnya dan rencana mengejarnya.", en: "Plan and actual sit side by side every week. If we slip, you know why and how we will catch up." },
  },
  {
    title: { id: "Satu penanggung jawab", en: "One point of contact" },
    body: { id: "Satu manajer proyek dari kontrak sampai garansi berakhir. Nomornya ada di tangan Anda.", en: "One project manager from contract to the end of the warranty. You have their number." },
  },
];

export const testimonials: { quote: Text; name: string; role: Text }[] = [
  {
    quote: {
      id: "Yang paling saya hargai: tidak ada biaya kejutan. RAB di awal dan tagihan terakhir selisihnya hanya pekerjaan tambah yang memang saya minta.",
      en: "What I value most: no surprise costs. The gap between the first bill of quantities and the final invoice was only the extras I asked for.",
    },
    name: "Ibu Ratna",
    role: { id: "Pemilik rumah, Cipete", en: "Homeowner, Cipete" },
  },
  {
    quote: {
      id: "Laporan tiap Jumat selalu datang, lengkap dengan foto dan kurva S. Rapat direksi kami jadi singkat karena semua angkanya sudah ada.",
      en: "The Friday report always arrived, with photos and the S-curve. Our board meetings got shorter because every number was already there.",
    },
    name: "Bapak Yudha",
    role: { id: "Direktur operasional, PT Lintas Nusa Kargo", en: "Operations director, PT Lintas Nusa Kargo" },
  },
  {
    quote: {
      id: "Kami tetap tinggal di rumah selama renovasi. Area kerja ditutup rapat, tukang datang dan pulang sesuai jam yang disepakati.",
      en: "We lived in the house throughout the renovation. Work areas were sealed off and the crew kept to the agreed hours.",
    },
    name: "Bapak Seno",
    role: { id: "Pemilik rumah, Tebet", en: "Homeowner, Tebet" },
  },
];

export const faqs: { id: string; q: Text; a: Text }[] = [
  {
    id: "biaya",
    q: { id: "Berapa biaya bangun rumah per meter persegi?", en: "How much does a house cost per square metre?" },
    a: {
      id: "Untuk wilayah Jabodetabek, rumah tinggal mulai Rp5,2 juta/m² (standar), Rp7,2 juta/m² (menengah), dan Rp10,5 juta/m² (premium). Angka akhirnya bergantung pada jumlah lantai, kondisi tanah, dan pilihan material. Kalkulator estimasi memberi rentang biaya dalam satu menit.",
      en: "In Greater Jakarta, houses start at Rp5.2 million/m² (standard), Rp7.2 million/m² (mid-range) and Rp10.5 million/m² (premium). The final figure depends on storeys, ground conditions and materials. The estimator gives you a range in about a minute.",
    },
  },
  {
    id: "termin",
    q: { id: "Bagaimana cara pembayarannya?", en: "How do payments work?" },
    a: {
      id: "Pembayaran mengikuti progres fisik: uang muka 20%, lalu 30% saat progres 30%, 25% saat progres 65%, 20% saat serah terima pertama, dan retensi 5% setelah masa pemeliharaan 6 bulan. Setiap tagihan disertai laporan progres.",
      en: "Payments follow physical progress: 20% down, 30% at 30% progress, 25% at 65% progress, 20% at first handover, and 5% retention after the six-month maintenance period. Every invoice comes with a progress report.",
    },
  },
  {
    id: "garansi",
    q: { id: "Garansinya apa saja?", en: "What does the warranty cover?" },
    a: {
      id: "Struktur dijamin 10 tahun, kebocoran atap dan dak 2 tahun, serta masa pemeliharaan 6 bulan untuk semua pekerjaan. Semuanya tertulis di kontrak.",
      en: "Structure is covered for 10 years, roof and slab leaks for 2 years, and all works get a six-month maintenance period. It is all written into the contract.",
    },
  },
  {
    id: "lama",
    q: { id: "Berapa lama membangun rumah dua lantai?", en: "How long does a two-storey house take?" },
    a: {
      id: "Rumah dua lantai seluas 200 m² umumnya selesai dalam 28 minggu sejak pondasi, di luar masa desain dan perizinan sekitar 10–12 minggu.",
      en: "A 200 m² two-storey house typically takes 28 weeks from foundations, plus about 10–12 weeks beforehand for design and permits.",
    },
  },
  {
    id: "izin",
    q: { id: "Apakah PBG dan SLF bisa diurus sekalian?", en: "Can you handle the PBG and SLF permits?" },
    a: {
      id: "Bisa. Kami menyiapkan gambar dan dokumen teknis, mengajukannya lewat SIMBG, dan mendampingi sampai izin terbit. PBG biasanya terbit dalam 6–10 minggu.",
      en: "Yes. We prepare the drawings and technical documents, file them through SIMBG and follow up until the permit is issued. A PBG usually takes 6–10 weeks.",
    },
  },
  {
    id: "wilayah",
    q: { id: "Wilayah mana saja yang dilayani?", en: "Where do you work?" },
    a: {
      id: "Jabodetabek, Bandung Raya, Semarang, Yogyakarta, Solo, Surabaya, dan Bali. Proyek komersial dan industri di kota besar luar Jawa bisa dibicarakan.",
      en: "Greater Jakarta, Greater Bandung, Semarang, Yogyakarta, Solo, Surabaya and Bali. Commercial and industrial projects in major cities outside Java are open to discussion.",
    },
  },
  {
    id: "desain",
    q: { id: "Saya sudah punya desain dari arsitek. Bisa bangun saja?", en: "I already have an architect's design. Can you build only?" },
    a: {
      id: "Bisa. Gambar dari arsitek Anda kami pelajari, lalu kami susun RAB dan jadwalnya. Kalau ada bagian yang berisiko di lapangan, kami sampaikan sebelum kontrak.",
      en: "Yes. We review your architect's drawings, then prepare the bill of quantities and schedule. If anything looks risky on site, we raise it before the contract.",
    },
  },
  {
    id: "pantau",
    q: { id: "Bagaimana saya memantau pekerjaan kalau jarang ke lokasi?", en: "How do I follow the work if I rarely visit the site?" },
    a: {
      id: "Setiap proyek punya kode pantau. Masukkan kodenya di bagian Pantau Proyek untuk melihat progres, kurva S, catatan mingguan, dan jadwal termin.",
      en: "Every project has a tracking code. Enter it under Track a Project to see progress, the S-curve, weekly notes and the payment schedule.",
    },
  },
];
