# Sangga Wastu

**Scroll to build.** Website kontraktor design & build yang bangunannya ikut berdiri saat halaman di-scroll: gambar kerja berubah menjadi struktur, lalu menjadi rumah jadi, pintunya terbuka, dan kamera masuk ke ruang dalam. Di bawahnya ada kalkulator estimasi biaya, dasbor pantau proyek, dan asisten tanya jawab yang bisa berhitung.

> **Proyek konsep** rancangan [ADFA STONES](https://adfastones.com/?ref=sangga-wastu). Sangga Wastu adalah nama rekaan. Alamat, kontak, proyek, klien, harga, dan seluruh angka di dalamnya adalah data contoh untuk memperlihatkan cara kerja situsnya.

Demo: [sanggawastu.adfastones.com](https://sanggawastu.adfastones.com)

![Beranda](docs/screenshots/beranda.jpg)

## 🇬🇧 In English

A concept website for a design & build contractor. "Sangga Wastu" is a made-up company, and every address, project, client, price and figure is sample data; the page says so itself.

The opening is a scroll-driven scene rendered in the browser. A blueprint of a house turns into bare structure and then into the finished building as two level lines climb the facade, the camera walks up the path, the front door swings open on its hinge, and you end up standing in the living room. A second scene raises a 12-storey office block floor by floor. Both are built from a single still image, a line drawing and a depth map, so the whole thing weighs about 3 MB and needs no video.

Below the scenes: a cost estimator (building type, area, storeys, specification, region, extras) with a cost breakdown, payment stages and a shareable link; a project tracking dashboard with an S-curve of planned versus actual progress, milestones, weekly log and payment stages; a filterable project index; a before/after slider; and a survey form that writes the WhatsApp message for you. The chat assistant turns "200 m² two-storey house in Bandung" into an estimate card that fills in the calculator, and a tracking code into a progress card. Figures always come from the estimate engine, never from the language model.

Indonesian by default, English with one click. No trackers, no third-party requests, self-hosted fonts.

## Adegan scroll

| | |
| --- | --- |
| ![Struktur](docs/screenshots/struktur.jpg) | ![Pintu terbuka](docs/screenshots/pintu.jpg) |
| **Struktur naik.** Dua garis level bergerak dari tanah ke atap: di atas garis pertama masih gambar kerja, di antaranya struktur polos, di bawah garis kedua bangunan jadi. | **Pintu terbuka.** Daun pintu adalah objek tiga dimensi yang berputar pada engselnya, dan ruang dalam sudah terlihat sebelum kamera melewati ambang. |
| ![Interior](docs/screenshots/interior.jpg) | ![Gedung](docs/screenshots/gedung.jpg) |
| **Masuk ke interior.** Adegan berakhir di ruang keluarga, lalu halaman berlanjut ke layanan. | **Skala komersial.** Adegan kedua menaikkan gedung 12 lantai, lengkap dengan penghitung lantai struktur dan fasad. |

Cara kerjanya:

- Setiap adegan hanya memakai tiga berkas: satu gambar bangunan, satu gambar garis bergaya gambar kerja, dan satu peta kedalaman. Tidak ada video dan tidak ada model 3D yang berat.
- Gambar dipasang pada bidang di ruang tiga dimensi (three.js). Fasad dibiarkan datar supaya garis lurus tetap lurus, sedangkan halaman depan mengikuti bidang tanah sehingga kamera benar-benar terasa berjalan mendekat.
- Peralihan gambar kerja, struktur, dan hasil jadi dikerjakan shader, mengikuti posisi scroll.
- Di layar tegak (HP), adegan memakai gambar berformat tegak dengan pintu dua daun.
- Tanpa WebGL, adegan diganti gambar diam dan seluruh isi tetap terbaca. Pengaturan *reduce motion* dihormati, dan ada tautan "Lewati animasi" untuk pengguna keyboard.

## Fitur

- **Kalkulator estimasi.** Enam jenis pekerjaan, tiga tingkat spesifikasi, enam wilayah, dan pekerjaan tambahan. Hasilnya berupa rentang biaya, biaya per m², lama pengerjaan, rincian per kelompok pekerjaan, dan jadwal termin. Tautannya bisa disalin, dan tombol "Minta survei" membawa angkanya ke formulir.
- **Pantau proyek.** Masukkan kode pantau untuk melihat progres fisik, kurva S rencana dan realisasi, perkiraan tanggal selesai, tonggak pekerjaan, catatan mingguan, dan status termin. Grafiknya bisa dibaca dengan keyboard dan punya tampilan tabel.
- **Tanya jawab "Saka".** Tulis "rumah 2 lantai 200 m2 di Bandung" dan asisten menampilkan kartu estimasi dengan tombol yang langsung mengisi kalkulator. Bisa juga dari anggaran ("budget 1,5 miliar dapat rumah seluas apa?") atau kode pantau ("cek SW-2502"). Obrolan sebelumnya diingat. Bekerja tanpa kunci API; dengan `GROQ_API_KEY`, percakapannya ditangani model bahasa.
- **Angka tidak pernah dari model.** Estimasi dan progres selalu dihitung mesin, dan jawaban model yang menyebut nominal di luar data ditolak otomatis.
- **Proyek.** Empat proyek berfoto, indeks 12 proyek yang bisa disaring per jenis, dan rincian tiap proyek termasuk yang terlambat dari jadwal.
- **Gambar kerja dan hasil jadi** dalam satu penggeser, serta **formulir survei** yang menyusun pesan WhatsApp di perangkat pengunjung. Isian tidak dikirim ke server mana pun.
- **Dua bahasa**, Indonesia dan Inggris. Tanpa pelacak, tanpa cookie pihak ketiga, font di-host sendiri.

| Estimasi biaya | Pantau proyek |
| --- | --- |
| ![Estimasi](docs/screenshots/estimasi.jpg) | ![Pantau](docs/screenshots/pantau.jpg) |

| Tanya jawab | Tampilan HP |
| --- | --- |
| ![Tanya jawab](docs/screenshots/obrolan.jpg) | <img src="docs/screenshots/hp-struktur.jpg" width="250" alt="Adegan di HP"> <img src="docs/screenshots/hp-pantau.jpg" width="250" alt="Dasbor di HP"> |

## Mode demo dan mode resmi

Satu sakelar di `src/data/site.ts` menentukan perilaku situs:

```ts
official: false,
```

| | `official: false` (sekarang) | `official: true` |
| --- | --- | --- |
| Keterangan "Proyek konsep" | Tampil di halaman dan footer | Hilang |
| Tombol WhatsApp | Membuka WhatsApp tanpa nomor tujuan | Langsung ke nomor admin |
| Mesin pencari | Diminta tidak mengindeks | Boleh mengindeks |

Untuk memakainya di perusahaan sungguhan, isi nama, alamat, dan nomor admin di `site.ts`, ganti data di `src/data/`, lalu ubah satu baris itu.

## Data

Semua isi halaman tinggal di berkas data dan mudah diganti:

- `src/data/site.ts`: nama, alamat, kontak.
- `src/data/services.ts`, `projects.ts`, `content.ts`: layanan, proyek, tahapan kerja, testimoni, dan pertanyaan umum.
- `src/data/tracker.ts`: proyek yang punya dasbor pantau (jadwal, tonggak, catatan mingguan, termin).
- `src/lib/estimate.ts`: harga dasar per m², faktor lantai dan wilayah, pekerjaan tambahan, serta termin.

Testimoni dan nama klien di dalamnya adalah contoh penulisan, bukan kutipan orang sungguhan.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Beberapa parameter berguna untuk demo:

- `?lang=en` membuka versi bahasa Inggris.
- `?jenis=rumah&luas=240&lantai=2&spek=premium&wilayah=bali#estimasi` langsung mengisi kalkulator.
- `?kode=SW-2502#pantau` langsung membuka dasbor proyek tersebut.

```bash
npm test          # 31 tes untuk mesin estimasi, pantauan proyek, tanya jawab, dan konsistensi data
npm run typecheck
npm run build
```

Tanya jawab berjalan tanpa konfigurasi. Untuk jawaban dari model bahasa, isi `GROQ_API_KEY` (lihat `.env.example`); faktanya tetap dibatasi pada data di `src/data/`. Setiap permintaan menulis satu baris `[chat]` di log server berisi mode dan model yang dipakai, tanpa isi percakapan, sehingga mudah dicek apakah model bahasa sedang aktif.

## Struktur

```
src/scene/       mesin adegan scroll (three.js) dan pengaitnya ke posisi scroll
src/components/  tampilan tiap bagian halaman
src/data/        isi: perusahaan, layanan, proyek, dasbor pantau
src/lib/         mesin: estimasi, pantauan, format, tanya jawab
src/app/         halaman, gaya, dan rute /api/chat
public/media/    gambar bangunan, gambar garis, dan peta kedalaman
tests/           tes mesin dan konsistensi data
```

Dibangun dengan Next.js 16, React 19, TypeScript, three.js, dan CSS biasa.

## Kredit

- Gambar rumah, gedung, dan renovasi adalah render ilustrasi untuk proyek konsep ini, bukan foto proyek nyata.
- Foto interior oleh Aalo Lens di [Unsplash](https://unsplash.com).
- Font: Archivo, IBM Plex Mono, dan Instrument Serif (SIL Open Font License).

## Lisensi

Hak cipta dilindungi, bukan open source. Lihat [LICENSE](LICENSE).
