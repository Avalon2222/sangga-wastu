"use client";

import { useEffect, useState } from "react";
import { services } from "@/data/services";
import { fullAddress, site } from "@/data/site";
import type { Text } from "@/lib/types";
import { useLang } from "./LangProvider";

const nav: { href: string; label: Text }[] = [
  { href: "#layanan", label: { id: "Layanan", en: "Services" } },
  { href: "#proyek", label: { id: "Proyek", en: "Projects" } },
  { href: "#proses", label: { id: "Proses", en: "Process" } },
  { href: "#estimasi", label: { id: "Estimasi", en: "Estimate" } },
  { href: "#pantau", label: { id: "Pantau", en: "Track" } },
  { href: "#kontak", label: { id: "Kontak", en: "Contact" } },
];

/** Kusen dengan pintu terbuka: tanda yang sama dengan adegan pembuka halaman. */
export function Mark() {
  return (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M4 25V7.5L14 3l10 4.5V25" strokeLinejoin="miter" />
      <path d="M10.5 25V13.5h7V25" strokeLinejoin="miter" />
      <path d="M1.5 25h25" strokeLinecap="square" />
    </svg>
  );
}

function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang" role="group" aria-label={lang === "id" ? "Bahasa" : "Language"}>
      <button type="button" aria-pressed={lang === "id"} onClick={() => setLang("id")}>
        ID
      </button>
      <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
        EN
      </button>
    </div>
  );
}

export function Header() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      // Kepala halaman menyingkir saat scroll turun supaya tidak menutupi adegan, lalu kembali saat scroll naik.
      if (Math.abs(now - last) > 6) setAway(now > last && now > 240);
      last = now;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const targets = nav.map((item) => document.querySelector(item.href)).filter((node): node is Element => Boolean(node));
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    targets.forEach((target) => watcher.observe(target));
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("keydown", close);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className={`top${away && !open ? " is-away" : ""}`}>
        <div className="top-bar">
          <a className="brand" href="#beranda" onClick={() => setOpen(false)}>
            <Mark />
            {site.name}
          </a>
          <nav className="top-nav" aria-label={lang === "id" ? "Navigasi utama" : "Main navigation"}>
            {nav.map((item) => (
              <a key={item.href} href={item.href} aria-current={active === item.href ? "true" : undefined}>
                {t(item.label)}
              </a>
            ))}
          </nav>
          <LangSwitch />
          <a className="btn btn-gold btn-small top-cta" href="#kontak">
            {lang === "id" ? "Survei gratis" : "Free survey"}
          </a>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu-sheet" aria-label={lang === "id" ? "Menu" : "Menu"} onClick={() => setOpen((value) => !value)}>
            <span />
          </button>
        </div>
      </header>
      <div className={`sheet${open ? " is-open" : ""}`} id="menu-sheet" aria-hidden={!open}>
        {nav.map((item, index) => (
          <a key={item.href} href={item.href} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
            <span>0{index + 1}</span>
            {t(item.label)}
          </a>
        ))}
        <a className="btn btn-gold" href="#kontak" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
          {lang === "id" ? "Minta survei gratis" : "Book a free survey"}
        </a>
      </div>
    </>
  );
}

export function Footer() {
  const { t, lang } = useLang();
  const id = lang === "id";
  return (
    <footer className="foot">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <a className="brand" href="#beranda">
            <Mark />
            {site.name}
          </a>
          <p>{id ? "Kontraktor design & build untuk rumah tinggal, bangunan komersial, dan interior. Satu tim dari gambar kerja sampai serah terima kunci." : "A design & build contractor for homes, commercial buildings and interiors. One team from working drawings to handing over the keys."}</p>
        </div>
        <div>
          <h3 className="mono">{id ? "Layanan" : "Services"}</h3>
          <ul>
            {services.map((service) => (
              <li key={service.id}>
                <a href="#layanan">{t(service.name)}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mono">{id ? "Jelajahi" : "Explore"}</h3>
          <ul>
            {nav.slice(1).map((item) => (
              <li key={item.href}>
                <a href={item.href}>{t(item.label)}</a>
              </li>
            ))}
            <li>
              <a href="#tanya">{id ? "Tanya jawab" : "FAQ"}</a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mono">{id ? "Kantor" : "Office"}</h3>
          <ul>
            <li>{fullAddress}</li>
            <li>{t(site.hours)}</li>
            <li>
              {site.phoneLabel} · {site.email}
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap foot-base">
        <p>
          © 2026 {site.name}. {id ? "Proyek konsep oleh" : "A concept project by"}{" "}
          <a href={site.studio.url} target="_blank" rel="noopener">
            {site.studio.name}
          </a>
          . {id ? "Nama perusahaan, proyek, klien, dan seluruh angka adalah data contoh." : "The company, projects, clients and all figures are sample data."}
        </p>
        <p>{id ? "Foto interior: Aalo Lens / Unsplash" : "Interior photo: Aalo Lens / Unsplash"}</p>
      </div>
    </footer>
  );
}
