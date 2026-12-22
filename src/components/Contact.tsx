"use client";

import { useEffect, useRef, useState } from "react";
import { fullAddress, site } from "@/data/site";
import { listen } from "@/lib/bus";
import { kindInfo, kinds } from "@/lib/estimate";
import type { Text } from "@/lib/types";
import { useLang } from "./LangProvider";

const budgets: Text[] = [
  { id: "Di bawah Rp500 juta", en: "Under Rp500 million" },
  { id: "Rp500 juta – Rp1,5 miliar", en: "Rp500 million – Rp1.5 billion" },
  { id: "Rp1,5 – 5 miliar", en: "Rp1.5 – 5 billion" },
  { id: "Di atas Rp5 miliar", en: "Over Rp5 billion" },
  { id: "Belum ditentukan", en: "Not decided yet" },
];

const starts: Text[] = [
  { id: "Secepatnya", en: "As soon as possible" },
  { id: "1–3 bulan lagi", en: "In 1–3 months" },
  { id: "3–6 bulan lagi", en: "In 3–6 months" },
  { id: "Masih menjajaki", en: "Just exploring" },
];

type Form = { name: string; phone: string; kind: string; place: string; area: string; budget: string; start: string; note: string };
const EMPTY: Form = { name: "", phone: "", kind: "", place: "", area: "", budget: "", start: "", note: "" };
const STORE = "sangga:survey";

/** Formulir survei. Tidak ada data yang dikirim ke server: pesan disusun lalu dibuka di WhatsApp pengunjung. */
export function Contact() {
  const { t, lang } = useLang();
  const id = lang === "id";
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORE) ?? "null") as Partial<Form> | null;
      if (saved && typeof saved === "object") setForm((current) => ({ ...current, ...Object.fromEntries(Object.entries(saved).filter(([key, value]) => key in EMPTY && typeof value === "string")) }));
    } catch {
      // Penyimpanan lokal tidak tersedia: formulir tetap berfungsi tanpa draf.
    }
    return listen("survey", (detail) => {
      setMessage("");
      setForm((current) => ({
        ...current,
        kind: detail.kind ?? current.kind,
        area: detail.area ? String(detail.area) : current.area,
        note: detail.note ?? current.note,
      }));
    });
  }, []);

  const set = (key: keyof Form, value: string) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      try {
        window.localStorage.setItem(STORE, JSON.stringify(next));
      } catch {
        // Abaikan: draf hanya kenyamanan tambahan.
      }
      return next;
    });
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = () => {
    const found: Partial<Record<keyof Form, string>> = {};
    if (form.name.trim().length < 2) found.name = id ? "Isi nama Anda." : "Please enter your name.";
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 9 || digits.length > 15) found.phone = id ? "Isi nomor WhatsApp yang aktif, misalnya 0812 3456 7890." : "Enter an active WhatsApp number, e.g. 0812 3456 7890.";
    if (!form.kind) found.kind = id ? "Pilih jenis proyeknya." : "Choose a project type.";
    if (form.place.trim().length < 3) found.place = id ? "Isi lokasi proyek, cukup kota atau kecamatan." : "Enter the project location; a city or district is enough.";
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0]!;
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    const lines = [
      id ? `Halo ${site.name}, saya ingin survei lokasi.` : `Hello ${site.name}, I would like to book a site survey.`,
      "",
      `${id ? "Nama" : "Name"}: ${form.name.trim()}`,
      `WhatsApp: ${form.phone.trim()}`,
      `${id ? "Jenis proyek" : "Project type"}: ${form.kind}`,
      `${id ? "Lokasi" : "Location"}: ${form.place.trim()}`,
      form.area ? `${id ? "Luas" : "Area"}: ${form.area} m²` : "",
      form.budget ? `${id ? "Anggaran" : "Budget"}: ${form.budget}` : "",
      form.start ? `${id ? "Rencana mulai" : "Planned start"}: ${form.start}` : "",
      form.note.trim() ? `${id ? "Catatan" : "Notes"}: ${form.note.trim()}` : "",
    ].filter((line, index) => line || index === 1);
    setMessage(lines.join("\n"));
    requestAnimationFrame(() => done.current?.focus());
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt(id ? "Salin pesan ini" : "Copy this message", message);
    }
  };

  const field = (key: keyof Form) => ({
    id: `f-${key}`,
    value: form[key],
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `e-${key}` : undefined,
  });
  const error = (key: keyof Form) =>
    errors[key] ? (
      <p className="field-error" id={`e-${key}`}>
        {errors[key]}
      </p>
    ) : null;

  return (
    <section className="sec sec-ink contact-sec" id="kontak">
      <div className="wrap contact">
        <div className="contact-side" data-reveal>
          <p className="eyebrow">{id ? "Kontak" : "Contact"}</p>
          <h2>
            {id ? "Mulai dari" : "Start with"} <em>{id ? "survei gratis." : "a free survey."}</em>
          </h2>
          <p>{id ? "Ceritakan rencana Anda. Tim kami datang ke lokasi, mengukur, lalu menyiapkan perkiraan biaya awal tanpa biaya dan tanpa ikatan." : "Tell us what you have in mind. We visit the site, measure up and prepare a first estimate, free of charge and with no obligation."}</p>
          <dl className="contact-info">
            <div>
              <dt>{id ? "Kantor" : "Office"}</dt>
              <dd>{fullAddress}</dd>
            </div>
            <div>
              <dt>{id ? "Jam kerja" : "Hours"}</dt>
              <dd>{t(site.hours)}</dd>
            </div>
            <div>
              <dt>{id ? "Telepon" : "Phone"}</dt>
              <dd>{site.phoneLabel}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{site.email}</dd>
            </div>
          </dl>
        </div>

        <div className="contact-card" data-reveal>
          {message ? (
            <div className="contact-done" ref={done} tabIndex={-1}>
              <p className="mono">{id ? "Pesan siap dikirim" : "Message ready"}</p>
              <h3>{id ? "Tinggal kirim lewat WhatsApp." : "Just send it on WhatsApp."}</h3>
              <pre>{message}</pre>
              <div className="contact-actions">
                <a className="btn btn-gold" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener">
                  {id ? "Buka WhatsApp" : "Open WhatsApp"}
                </a>
                <button type="button" className="btn btn-ghost" onClick={copy}>
                  {copied ? (id ? "Tersalin" : "Copied") : id ? "Salin pesan" : "Copy message"}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setMessage("")}>
                  {id ? "Ubah isian" : "Edit details"}
                </button>
              </div>
              <p className="contact-fine">{id ? "Karena ini situs demo, nomor tujuan sengaja dikosongkan: WhatsApp akan meminta Anda memilih kontak sendiri." : "As this is a demo site the recipient is left blank on purpose: WhatsApp will ask you to choose a contact."}</p>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
            >
              <div className="field">
                <label htmlFor="f-name">{id ? "Nama" : "Name"}</label>
                <input {...field("name")} autoComplete="name" maxLength={80} onChange={(event) => set("name", event.target.value)} />
                {error("name")}
              </div>
              <div className="field">
                <label htmlFor="f-phone">{id ? "Nomor WhatsApp" : "WhatsApp number"}</label>
                <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="0812 3456 7890" onChange={(event) => set("phone", event.target.value)} />
                {error("phone")}
              </div>
              <div className="field">
                <label htmlFor="f-kind">{id ? "Jenis proyek" : "Project type"}</label>
                <select {...field("kind")} onChange={(event) => set("kind", event.target.value)}>
                  <option value="">{id ? "Pilih" : "Choose"}</option>
                  {kinds.map((kind) => (
                    <option key={kind} value={kindInfo[kind].name.id}>
                      {t(kindInfo[kind].name)}
                    </option>
                  ))}
                  <option value="Perizinan & manajemen konstruksi">{id ? "Perizinan & manajemen konstruksi" : "Permits & construction management"}</option>
                  {form.kind && !kinds.some((kind) => kindInfo[kind].name.id === form.kind) && form.kind !== "Perizinan & manajemen konstruksi" ? <option value={form.kind}>{form.kind}</option> : null}
                </select>
                {error("kind")}
              </div>
              <div className="field">
                <label htmlFor="f-place">{id ? "Lokasi proyek" : "Project location"}</label>
                <input {...field("place")} maxLength={80} placeholder={id ? "Contoh: Cinere, Depok" : "e.g. Cinere, Depok"} onChange={(event) => set("place", event.target.value)} />
                {error("place")}
              </div>
              <div className="field field-half">
                <label htmlFor="f-area">
                  {id ? "Luas (m²)" : "Area (m²)"} <span>{id ? "opsional" : "optional"}</span>
                </label>
                <input {...field("area")} inputMode="numeric" maxLength={6} onChange={(event) => set("area", event.target.value.replace(/[^\d]/g, ""))} />
              </div>
              <div className="field field-half">
                <label htmlFor="f-budget">
                  {id ? "Anggaran" : "Budget"} <span>{id ? "opsional" : "optional"}</span>
                </label>
                <select {...field("budget")} onChange={(event) => set("budget", event.target.value)}>
                  <option value="">{id ? "Pilih" : "Choose"}</option>
                  {budgets.map((item) => (
                    <option key={item.id} value={t(item)}>
                      {t(item)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-start">
                  {id ? "Rencana mulai" : "Planned start"} <span>{id ? "opsional" : "optional"}</span>
                </label>
                <select {...field("start")} onChange={(event) => set("start", event.target.value)}>
                  <option value="">{id ? "Pilih" : "Choose"}</option>
                  {starts.map((item) => (
                    <option key={item.id} value={t(item)}>
                      {t(item)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field field-wide">
                <label htmlFor="f-note">
                  {id ? "Catatan" : "Notes"} <span>{id ? "opsional" : "optional"}</span>
                </label>
                <textarea {...field("note")} rows={3} maxLength={600} placeholder={id ? "Contoh: lahan 10 × 20 m, ingin 4 kamar tidur dan carport 2 mobil." : "e.g. a 10 × 20 m plot, four bedrooms and a two-car carport."} onChange={(event) => set("note", event.target.value)} />
              </div>
              <div className="field field-wide contact-submit">
                <button type="submit" className="btn btn-gold">
                  {id ? "Susun pesan survei" : "Prepare my survey request"}
                </button>
                <p className="contact-fine">{id ? "Isian tidak dikirim ke server mana pun. Pesan disusun di perangkat Anda, lalu Anda sendiri yang mengirimnya lewat WhatsApp." : "Nothing is sent to any server. The message is put together on your device and you send it yourself on WhatsApp."}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
