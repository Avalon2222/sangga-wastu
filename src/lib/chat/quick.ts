import { faqs, steps } from "../../data/content.ts";
import { services } from "../../data/services.ts";
import { fullAddress, site } from "../../data/site.ts";
import { trackedCodes } from "../../data/tracker.ts";
import { gradeInfo, grades, kindInfo, regions } from "../estimate.ts";
import type { Kind } from "../estimate.ts";
import { rupiahShort } from "../format.ts";
import type { Lang } from "../types.ts";
import type { AddonId } from "../estimate.ts";
import { addonLines, readKind } from "./plan.ts";

export const sections = ["layanan", "proyek", "proses", "estimasi", "pantau", "tanya", "kontak"] as const;
export type Section = (typeof sections)[number];
export type Reply = { text: string; section?: Section };

/** Cocok sebagai kata utuh, termasuk dengan akhiran -nya, -kah, -lah. */
const has = (text: string, pattern: string) => new RegExp(`(^|[^a-z0-9])(${pattern})(nya|kah|lah)?(?![a-z])`, "i").test(text);
const faq = (id: string, lang: Lang) => faqs.find((item) => item.id === id)!.a[lang];

export function priceLines(kind: Kind, lang: Lang): string {
  const info = kindInfo[kind];
  return grades.map((grade) => `${gradeInfo[grade].name[lang]}: ${rupiahShort(info.base[grade], lang)}/m²`).join("\n");
}

const conceptNote = (lang: Lang): Reply => ({
  text:
    lang === "id"
      ? `${site.name} adalah proyek konsep buatan ${site.studio.name}. Perusahaan, proyek, dan angkanya adalah data contoh. Fungsinya nyata: kalkulator, dasbor pantau, dan obrolan ini bisa dicoba.`
      : `${site.name} is a concept project by ${site.studio.name}. The company, projects and figures are sample data. The features are real: the estimator, tracking dashboard and this chat all work.`,
});

/** Pertanyaan apakah perusahaan ini nyata selalu dijawab apa adanya. Null kalau pesannya bukan soal itu. */
export function conceptReply(raw: string, lang: Lang): Reply | null {
  const text = raw.toLowerCase();
  const asked =
    has(text, "beneran|sungguhan|fiktif|bohongan|palsu|abal-abal|real company|fake|proyek konsep|concept project|data contoh|sample data|adfa|siapa yang (buat|bikin)|who (made|built)") ||
    /(perusahaan|kontraktor|pt|situs|web|website)\s+(ini\s+|kalian\s+)?(asli|nyata|resmi|demo)|(is|are) (this|it|you)( a| an)? (real|legit|actual)|(cuma|hanya|just a) demo/i.test(text);
  return asked ? conceptNote(lang) : null;
}

const extras: [AddonId, string][] = [
  ["kolam", "kolam|kolam renang|pool|swimming pool"],
  ["surya", "panel surya|surya|solar|plts"],
  ["smart", "smart home|cctv"],
  ["lanskap", "lanskap|landscape|taman|garden|carport"],
];

/** Harga pekerjaan tambahan yang ditanyakan. Null kalau pesannya bukan soal pekerjaan tambahan. */
export function addonReply(raw: string, lang: Lang): Reply | null {
  const id = lang === "id";
  const text = raw.toLowerCase();
  const asked = extras.filter(([, pattern]) => has(text, pattern)).map(([addon]) => addon);
  if (!asked.length && !has(text, "pekerjaan tambahan|add-?ons?|extras")) return null;
  return {
    text: `${id ? "Harga pekerjaan tambahan, di luar biaya fisik bangunan:" : "Prices for extras, on top of the build cost:"}\n${addonLines(lang, asked).join("\n")}\n${id ? "Semuanya bisa ditambahkan di kalkulator estimasi." : "You can add any of them in the estimator."}`,
    section: "estimasi",
  };
}

/** Jawaban kata kunci dari data di berkas, dipakai saat model bahasa tidak tersedia. */
export function quickReply(raw: string, lang: Lang): Reply {
  const id = lang === "id";
  const text = raw.toLowerCase();
  const kind = readKind(text);

  const concept = conceptReply(raw, lang);
  if (concept) return concept;

  if (has(text, "di mana|dimana|where|alamat|address") && has(text, "kantor|office|kalian|anda|kamu|workshop|lokasi|alamat|address|you")) {
    return {
      text: id ? `Kantor kami di ${fullAddress}. ${site.hours.id}.` : `Our office is at ${fullAddress}. ${site.hours.en}.`,
      section: "kontak",
    };
  }

  if (has(text, "garansi|warranty|jaminan|retensi|bocor|leak")) return { text: faq("garansi", lang), section: "tanya" };

  if (has(text, "bayar|pembayaran|termin|dp|uang muka|cicil|cicilan|payment|installment|kpr|down payment")) {
    const extra = has(text, "kpr|cicil|cicilan|installment")
      ? id
        ? " Kami tidak menyediakan cicilan sendiri, tetapi RAB dan gambar kami bisa dipakai untuk pengajuan KPR bangun ke bank."
        : " We do not offer financing ourselves, but our drawings and bill of quantities can support a construction loan application."
      : "";
    return { text: faq("termin", lang) + extra, section: "estimasi" };
  }

  if (has(text, "izin|pbg|slf|imb|permit|simbg|perizinan")) return { text: faq("izin", lang), section: "layanan" };

  const extras = addonReply(raw, lang);
  if (extras) return extras;

  if (has(text, "pantau|progres|progress|track|tracking|kurva s|s-curve|laporan|kode proyek|dasbor|dashboard")) {
    return {
      text: id
        ? `Setiap proyek punya kode pantau. Tulis kodenya di sini atau buka bagian Pantau Proyek. Kode contoh yang bisa dicoba: ${trackedCodes.join(", ")}.`
        : `Every project has a tracking code. Type it here or open Track a Project. Sample codes you can try: ${trackedCodes.join(", ")}.`,
      section: "pantau",
    };
  }

  if (has(text, "berapa lama|durasi|lama|how long|duration|selesai kapan|waktu pengerjaan|timeline")) {
    return {
      text: id
        ? `${faq("lama", lang)} Sebutkan jenis bangunan dan luasnya, nanti saya hitungkan durasinya.`
        : `${faq("lama", lang)} Tell me the building type and floor area and I will work out the duration.`,
      section: "estimasi",
    };
  }

  if (has(text, "harga|biaya|tarif|price|cost|per meter|per m2|per m²|berapa|rab|how much|rate")) {
    if (kind) {
      return {
        text: `${id ? `Biaya ${kindInfo[kind].name.id.toLowerCase()} per m² di Jabodetabek:` : `${kindInfo[kind].name.en} cost per m² in Greater Jakarta:`}\n${priceLines(kind, lang)}\n${id ? "Sebutkan luasnya, nanti saya hitungkan rentang biayanya." : "Tell me the floor area and I will work out a range."}`,
        section: "estimasi",
      };
    }
    return { text: `${faq("biaya", lang)}`, section: "estimasi" };
  }

  if (has(text, "wilayah|area layanan|daerah|kota mana|luar kota|where do you work|coverage|melayani|jangkauan")) {
    return { text: `${faq("wilayah", lang)}`, section: "tanya" };
  }

  if (has(text, "proses|tahap|tahapan|alur|langkah|process|steps|mulai dari mana|how does it work|cara kerja")) {
    return {
      text: `${id ? "Alurnya enam tahap:" : "There are six stages:"}\n${steps.map((step, index) => `${index + 1}. ${step.name[lang]} (${step.time[lang]})`).join("\n")}`,
      section: "proses",
    };
  }

  if (has(text, "arsitek|desain sendiri|sudah punya desain|punya gambar|own design|architect|bangun saja|build only")) return { text: faq("desain", lang), section: "tanya" };

  if (has(text, "material|spesifikasi|spek|specification|kualitas|quality|granit|keramik")) {
    return {
      text: `${id ? "Ada tiga kelas spesifikasi:" : "There are three specification levels:"}\n${grades.map((grade) => `${gradeInfo[grade].name[lang]}: ${gradeInfo[grade].note[lang]}`).join("\n")}`,
      section: "estimasi",
    };
  }

  if (has(text, "survei|survey|konsultasi|consult|consultation|datang|kunjung|visit|janji|meeting|ketemu|jadwal")) {
    return {
      text: id
        ? "Survei lokasi dan konsultasi pertama tidak dipungut biaya. Isi formulir di bagian Kontak, lalu tim kami menghubungi Anda untuk mengatur jadwal."
        : "The site survey and first consultation are free. Fill in the form under Contact and our team will get in touch to set a time.",
      section: "kontak",
    };
  }

  if (has(text, "alamat|kantor di mana|lokasi kantor|address|where are you|jam buka|jam kerja|jam operasional|hours|telepon|telp|phone|email|whatsapp|wa|kontak|contact|hubungi")) {
    return {
      text: id
        ? `Kantor: ${fullAddress}. ${site.hours.id}. Telepon ${site.phoneLabel}, email ${site.email}.`
        : `Office: ${fullAddress}. ${site.hours.en}. Phone ${site.phoneLabel}, email ${site.email}.`,
      section: "kontak",
    };
  }

  if (has(text, "portofolio|portfolio|proyek|project|projects|hasil kerja|pernah bangun|contoh|referensi|pengalaman|experience")) {
    return {
      text: id
        ? "Sejak 2011 kami menyelesaikan 186 proyek, dari rumah tinggal sampai gedung kantor 12 lantai. Dua belas di antaranya ada di bagian Proyek, lengkap dengan luas, durasi, dan ketepatan jadwalnya."
        : "Since 2011 we have completed 186 projects, from private homes to a 12-storey office building. Twelve of them are under Projects, with area, duration and schedule performance.",
      section: "proyek",
    };
  }

  if (kind || has(text, "layanan|jasa|service|services|bisa apa|kerjakan apa|what do you do|bangun apa")) {
    const service = kind ? services.find((item) => item.kind === kind || (kind === "ruko" && item.id === "komersial")) : undefined;
    if (service) {
      return {
        text: `${service.name[lang]}: ${service.body[lang]}\n${service.facts.map((fact) => `${fact.label[lang]}: ${fact.value[lang]}`).join(" · ")}`,
        section: "layanan",
      };
    }
    return {
      text: `${id ? "Layanan kami:" : "Our services:"}\n${services.map((item) => `• ${item.name[lang]}: ${item.line[lang]}`).join("\n")}`,
      section: "layanan",
    };
  }

  if (has(text, "halo|hai|hi|hello|pagi|siang|sore|malam|permisi|assalamualaikum|hey")) {
    return {
      text: id
        ? `Halo, saya ${site.assistant}. Saya bisa menghitung estimasi biaya, mengecek progres proyek dari kode pantau, atau menjawab soal layanan, termin, dan garansi.`
        : `Hello, I am ${site.assistant}. I can work out a cost estimate, check project progress from a tracking code, or answer questions on services, payments and warranty.`,
    };
  }

  if (has(text, "terima kasih|makasih|thanks|thank you|thx|oke|ok|siap")) {
    return { text: id ? "Sama-sama. Kalau ada yang ingin dihitung atau ditanyakan lagi, tulis saja." : "You are welcome. If there is anything else to work out or ask, just type it." };
  }

  return {
    text: id
      ? `Saya belum menangkap maksudnya. Coba salah satu ini: "rumah 2 lantai 200 m2 di Bandung", "budget 1,5 miliar dapat rumah seluas apa?", "cek ${trackedCodes[0]}", atau tanyakan soal termin, garansi, dan izin.`
      : `I did not quite catch that. Try one of these: "2-storey house, 200 m2 in Bandung", "what size house fits a 1.5 billion budget?", "check ${trackedCodes[0]}", or ask about payments, warranty and permits.`,
  };
}

export const regionList = (lang: Lang) => regions.map((region) => region.name[lang]).join(", ");
