import type { Text } from "../lib/types.ts";

/**
 * Identitas perusahaan. Sangga Wastu adalah nama rekaan untuk proyek konsep ini,
 * jadi alamat, nomor, dan angka di bawah hanyalah data contoh.
 */
export const site = {
  name: "Sangga Wastu",
  legal: "PT Sangga Wastu Konstruksi",
  tagline: { id: "Kontraktor design & build", en: "Design & build contractor" } satisfies Text,
  since: 2011,
  /** false = situs masih berupa demo: muncul keterangan proyek konsep dan mesin pencari tidak mengindeks. */
  official: false,
  studio: { name: "ADFA STONES", url: "https://adfa-stones.vercel.app/?ref=sangga-wastu" },
  address: {
    street: "Jl. Wijaya Kusuma No. 18",
    area: "Kebayoran Baru",
    city: "Jakarta Selatan",
    postal: "12160",
  },
  hours: { id: "Senin sampai Sabtu, 08.00 sampai 17.00 WIB", en: "Monday to Saturday, 08:00 to 17:00 WIB" } satisfies Text,
  /** Sengaja kosong. Tanpa nomor, tautan WhatsApp membuka pilihan kontak milik pengunjung. */
  whatsapp: "",
  phoneLabel: "021-5550-0118",
  email: "halo@sanggawastu.example",
  assistant: "Saka",
} as const;

export const fullAddress = `${site.address.street}, ${site.address.area}, ${site.address.city} ${site.address.postal}`;
