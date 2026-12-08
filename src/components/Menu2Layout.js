/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  MapPin,
  RefreshCw,
  CheckCircle2,
  Clock,
  Lock,
  ArrowRight,
  Sparkles,
  Info
} from "lucide-react";
import { useTenant } from "@/context/TenantContext";

// Cadangan otomatis jika file /assets/layout-tenant-josjisfest.svg belum ditemukan
const FALLBACK_SVG = `
<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg">
  <rect width="960" height="540" rx="20" fill="#F3F2F8"/>
  <rect x="0" y="28" width="960" height="20" fill="#9398F8"/>
  <rect x="0" y="492" width="960" height="20" fill="#9398F8"/>
  ${Array.from({ length: 15 }, (_, i) => {
    const x = 44 + i * 59;
    return `<rect id="A${i + 1}" x="${x}" y="92" width="46" height="44" rx="6" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>`;
  }).join("")}
  <line x1="860" y1="270" x2="100" y2="270" stroke="#1E1035" stroke-width="2.5" stroke-dasharray="8 6"/>
  <polyline points="114,262 100,270 114,278" fill="none" stroke="#1E1035" stroke-width="2.5" stroke-linecap="round"/>
  ${Array.from({ length: 15 }, (_, i) => {
    const x = 44 + i * 59;
    return `<rect id="A${i + 16}" x="${x}" y="404" width="46" height="44" rx="6" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>`;
  }).join("")}
</svg>
`;

function normalizeBoothStatus(rawStatus) {
  const val = String(rawStatus || "").toLowerCase().trim();
  if (val.includes("fully") || val.includes("lunas") || val.includes("hitam")) {
    return "fully_booked";
  }
  if (val.includes("dp") || val.includes("booked") || val.includes("biru")) {
    return "dp_booked";
  }
  return "available";
}

function FacilityVectorIcon({ type }) {
  switch (type) {
    case "tenda":
      return (
        <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
          <path d="M10 30L32 10L54 30H10Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M15 30V52H49V30" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <rect x="26" y="37" width="12" height="15" rx="2" fill="#EC4899" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );
    case "meja":
      return (
        <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
          <rect x="10" y="24" width="44" height="8" rx="3" fill="#FFFFFF" />
          <path d="M16 32V50M48 32V50M22 32V46M42 32V46" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "kursi":
      return (
        <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
          <rect x="14" y="16" width="14" height="18" rx="3" fill="#FACC15" />
          <rect x="14" y="34" width="16" height="5" rx="2" fill="#FFFFFF" />
          <path d="M16 39V50M28 39V50" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="36" y="16" width="14" height="18" rx="3" fill="#38BDF8" />
          <rect x="34" y="34" width="16" height="5" rx="2" fill="#FFFFFF" />
          <path d="M36 39V50M48 39V50" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "lampu":
      return (
        <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
          <path d="M32 10V18" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <path d="M23 30C23 24.5 27 20 32 20C37 20 41 24.5 41 30C41 34 38.5 36.8 37 39H27C25.5 36.8 23 34 23 30Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="27" y="40" width="10" height="6" rx="2" fill="#FFFFFF" />
        </svg>
      );
    case "listrik":
      return (
        <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
          <rect x="13" y="20" width="38" height="24" rx="7" fill="#FFFFFF" />
          <circle cx="25" cy="32" r="6" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2" />
          <circle cx="23" cy="32" r="1.5" fill="#1E1035" />
          <circle cx="27" cy="32" r="1.5" fill="#1E1035" />
          <circle cx="39" cy="32" r="6" fill="#FCE7F3" stroke="#EC4899" strokeWidth="2" />
          <circle cx="37" cy="32" r="1.5" fill="#1E1035" />
          <circle cx="41" cy="32" r="1.5" fill="#1E1035" />
        </svg>
      );
    case "fascia":
      return (
        <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
          <rect x="10" y="20" width="44" height="22" rx="5" fill="#FFFFFF" />
          <rect x="15" y="25" width="34" height="12" rx="3" fill="#EC4899" />
          <path d="M20 31H44" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
          <rect x="12" y="18" width="40" height="28" rx="6" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="19" y="25" width="26" height="14" rx="3" fill="#1E1035" />
          <text x="32" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">2x KRU</text>
        </svg>
      );
  }
}

export default function Menu2Layout() {
  const {
    userSession,
    kavlingData,
    assetMap,
    assetsReady,
    selectedKavling,
    setSelectedKavling,
    setActiveTab,
    isLoading,
    refreshData
  } = useTenant();

  const [svgMarkup, setSvgMarkup] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const svgContainerRef = useRef(null);

  const logoSrc = assetMap["logo-josjisfest"];
  const stageSrc = assetMap["stage-josjisfest"];

  // 1. Muat file SVG langsung dari public/assets/layout-tenant-josjisfest.svg
  useEffect(() => {
    let isMounted = true;
    async function loadSvgDirect() {
      try {
        const res = await fetch("/assets/layout-tenant-josjisfest.svg");
        if (res.ok) {
          const text = await res.text();
          if (isMounted && text.includes("<svg")) {
            setSvgMarkup(text);
            return;
          }
        }
      } catch (err) {
        console.warn("Memakai SVG cadangan:", err);
      }
      if (isMounted) setSvgMarkup(FALLBACK_SVG);
    }
    loadSvgDirect();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Petakan Status Kavling A1 - A30 dari Google Sheets (GAS)
  const boothStatusMap = useMemo(() => {
    const map = {};
    for (let i = 1; i <= 30; i++) {
      const code = `A${i}`;
      map[code] = {
        code,
        row: i <= 15 ? "Baris Atas (A1–A15)" : "Baris Bawah (A16–A30)",
        status: "available",
        brand: ""
      };
    }

    if (Array.isArray(kavlingData)) {
      kavlingData.forEach((item) => {
        const rawCode = String(item.kode_kavling || item.no_tenant || item.id || "")
          .toUpperCase()
          .trim();
        if (map[rawCode]) {
          map[rawCode] = {
            ...map[rawCode],
            status: normalizeBoothStatus(item.status_warna || item.status),
            brand: item.nama_brand || item.brand_name || ""
          };
        }
      });
    }
    return map;
  }, [kavlingData]);

  const stats = useMemo(() => {
    const all = Object.values(boothStatusMap);
    return {
      available: all.filter((b) => b.status === "available").length,
      dp_booked: all.filter((b) => b.status === "dp_booked").length,
      fully_booked: all.filter((b) => b.status === "fully_booked").length
    };
  }, [boothStatusMap]);

  // 3. Render SVG Figma, Perbaiki viewBox Otomatis, & Sinkronkan Warna Merah/Biru/Hitam
  useEffect(() => {
    const container = svgContainerRef.current;
    if (!container || !svgMarkup) return;

    container.innerHTML = svgMarkup;
    const svgEl = container.querySelector("svg");
    if (!svgEl) return;

    // Pastikan viewBox terpasang agar tinggi SVG tidak pernah menyusut menjadi 0px
    const attrW = parseFloat(svgEl.getAttribute("width") || "0");
    const attrH = parseFloat(svgEl.getAttribute("height") || "0");
    if (!svgEl.getAttribute("viewBox") && attrW > 0 && attrH > 0) {
      svgEl.setAttribute("viewBox", `0 0 ${attrW} ${attrH}`);
    }
    svgEl.removeAttribute("width");
    svgEl.removeAttribute("height");
    svgEl.style.width = "100%";
    svgEl.style.height = "auto";
    svgEl.style.display = "block";
    svgEl.style.borderRadius = "12px";

    // Cari ID eksplisit #A1..#A30 terlebih dahulu
    const matchedElements = [];
    for (let i = 1; i <= 30; i++) {
      const el = svgEl.querySelector(`#A${i}, #a${i}`);
      if (el) matchedElements.push({ code: `A${i}`, el });
    }

    // Jika Figma tidak mengekspor ID A1..A30, isolasi tepat 30 kotak stan berdasarkan ukuran seragam
    if (matchedElements.length < 30) {
      matchedElements.length = 0;
      const allShapes = Array.from(svgEl.querySelectorAll("rect, path")).filter(
        (el) => !el.closest("defs") && !el.closest("clipPath") && !el.closest("mask")
      );

      const candidates = [];
      allShapes.forEach((shape) => {
        try {
          const bbox = shape.getBBox();
          const ratio = bbox.width / (bbox.height || 1);
          if (bbox.width >= 16 && bbox.height >= 16 && ratio >= 0.7 && ratio <= 1.45) {
            candidates.push({ shape, bbox });
          }
        } catch {
          // Lewati elemen tanpa dimensi BBox
        }
      });

      if (candidates.length >= 30) {
        // Ambil ukuran median kotak stan agar elemen watermark huruf/ikon tersaring
        const widths = candidates.map((c) => c.bbox.width).sort((a, b) => a - b);
        const medianW = widths[Math.floor(widths.length / 2)];

        let boothBoxes = candidates.filter(
          (c) => Math.abs(c.bbox.width - medianW) <= medianW * 0.28
        );
        if (boothBoxes.length < 30) boothBoxes = candidates;

        const sliced = boothBoxes.slice(0, 30);
        const ys = sliced.map((b) => b.bbox.y);
        const midY = (Math.min(...ys) + Math.max(...ys)) / 2;

        const topRow = sliced
          .filter((b) => b.bbox.y < midY)
          .sort((a, b) => a.bbox.x - b.bbox.x);
        const bottomRow = sliced
          .filter((b) => b.bbox.y >= midY)
          .sort((a, b) => a.bbox.x - b.bbox.x);

        const ordered = [...topRow, ...bottomRow];
        ordered.forEach((item, idx) => {
          const code = `A${idx + 1}`;
          item.shape.setAttribute("id", code);
          matchedElements.push({ code, el: item.shape });
        });
      }
    }

    // Warnai 30 kotak stan sesuai aturan Figma: Merah = Tersedia, Biru = DP 50%, Hitam = Lunas
    const svgNS = "http://www.w3.org/2000/svg";
    matchedElements.forEach(({ code, el }) => {
      const info = boothStatusMap[code];
      const status = info ? info.status : "available";
      const isSelected = selectedKavling === code;
      const isDimmed = statusFilter !== "all" && statusFilter !== status;

      let fillHex = "#EF4444"; // Merah (Tersedia)
      let strokeHex = "#991B1B";
      let strokeW = "2";

      if (status === "dp_booked") {
        fillHex = "#2563EB"; // Biru (DP 50%)
        strokeHex = "#1E40AF";
      } else if (status === "fully_booked") {
        fillHex = "#111827"; // Hitam (Lunas)
        strokeHex = "#000000";
      }

      if (isSelected) {
        strokeHex = "#FACC15";
        strokeW = "4";
      }

      el.style.fill = fillHex;
      el.style.stroke = strokeHex;
      el.style.strokeWidth = strokeW;
      el.style.cursor = "pointer";
      el.style.transition = "all 0.2s ease";
      el.style.opacity = isDimmed ? "0.22" : "1";

      el.onclick = () => {
        setSelectedKavling(code);
      };

      try {
        const bbox = el.getBBox();
        const label = document.createElementNS(svgNS, "text");
        label.setAttribute("x", String(bbox.x + bbox.width / 2));
        label.setAttribute("y", String(bbox.y + bbox.height / 2 + 4));
        label.setAttribute("text-anchor", "middle");
        label.setAttribute("fill", isSelected ? "#FACC15" : "#FFFFFF");
        label.setAttribute("font-family", "Plus Jakarta Sans, sans-serif");
        label.setAttribute("font-weight", "800");
        label.setAttribute("font-size", bbox.width < 32 ? "9" : "12");
        label.style.pointerEvents = "none";
        label.style.opacity = isDimmed ? "0.22" : "1";
        label.textContent = code;
        el.parentNode.appendChild(label);
      } catch {
        // Abaikan jika BBox gagal dibaca
      }
    });
  }, [svgMarkup, boothStatusMap, selectedKavling, statusFilter, setSelectedKavling]);

  const activeBooth = selectedKavling ? boothStatusMap[selectedKavling] : null;

  const katalogFasilitas = [
    {
      id: "tenda",
      title: "Tenda Kerucut",
      spec: "Sarnafil ukuran 3 × 3 m",
      badge: "1 Unit",
      gradientClass: "fac-grad-purple"
    },
    {
      id: "meja",
      title: "Meja Serbaguna",
      spec: "Ukuran 120 × 60 cm",
      badge: "1 Unit",
      gradientClass: "fac-grad-pink"
    },
    {
      id: "kursi",
      title: "Kursi Penjaga",
      spec: "Kursi plastik standar",
      badge: "2 Unit",
      gradientClass: "fac-grad-purple"
    },
    {
      id: "lampu",
      title: "Lampu Penerangan",
      spec: "LED terang terpasang",
      badge: "20 Watt",
      gradientClass: "fac-grad-pink"
    },
    {
      id: "listrik",
      title: "Terminal Listrik",
      spec: "2 lubang (1 jalur / 2 tenda)",
      badge: "MCB 2A",
      gradientClass: "fac-grad-purple"
    },
    {
      id: "fascia",
      title: "Fascia Banner",
      spec: "Spanduk nama brand depan",
      badge: "Custom",
      gradientClass: "fac-grad-pink"
    },
    {
      id: "tiket",
      title: "Tiket Akses Kru",
      spec: "Free pass area tenant",
      badge: "2 Tiket",
      gradientClass: "fac-grad-purple"
    }
  ];

  const handleLanjutOrder = () => {
    if (!activeBooth || activeBooth.status !== "available") return;
    setActiveTab("menu3");
  };

  return (
    <div>
      {/* 1. CURVED HEADER */}
      <header className="festival-header" style={{ paddingBottom: "76px" }}>
        {assetsReady && stageSrc && (
          <img src={stageSrc} alt="" className="header-stage-bg" />
        )}
        <div className="header-overlay" />

        <div className="profile-top-bar">
          <div className="profile-left">
            <div className="profile-avatar">
              {assetsReady && logoSrc ? (
                <img src={logoSrc} alt="" />
              ) : (
                <Sparkles size={20} color="#db2777" />
              )}
            </div>
            <div>
              <div className="venue-meta-label">
                <MapPin size={12} color="#fde047" />
                <span>{userSession ? userSession.name : "Pilih Posisi Stan"}</span>
              </div>
              <div className="venue-meta-title">Layout Kavling A1 – A30</div>
            </div>
          </div>

          <button
            type="button"
            className="notif-bell-btn"
            title="Sinkronkan Status Kavling Live"
            onClick={refreshData}
          >
            <RefreshCw size={17} className={isLoading ? "spin-icon" : ""} />
          </button>
        </div>
      </header>

      <main className="content-body">
        {/* 2. MINI HERO CARD */}
        <section className="hero-promo-card" style={{ marginTop: "-56px", padding: "14px 16px" }}>
          <div className="hero-text-area">
            <div className="hero-tenant-kicker">DENAH SPASIAL VENUE</div>
            <h1 className="font-more-sugar" style={{ fontSize: "24px", lineHeight: 1.08 }}>
              <span className="grad-jos">Jos</span>
              <span className="grad-jis">Jis</span>
              <span className="grad-fest">Fest </span>
              <span className="grad-2026">2026</span>
            </h1>
            <p className="hero-sub-promoter" style={{ fontSize: "10.5px", marginTop: "2px" }}>
              KETUK KOTAK MERAH UNTUK MEMILIH POSISI KAVLING
            </p>
          </div>

          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <span className="hero-tag-open" style={{ display: "inline-block" }}>
              {stats.available}/30 TERSEDIA
            </span>
          </div>
        </section>

        {/* 3. CAPSULE FILTER STATUS */}
        <div className="layout-filter-pills">
          <button
            type="button"
            className={`filter-pill-btn ${statusFilter === "all" ? "active" : ""}`}
            onClick={() => setStatusFilter("all")}
          >
            Semua (30)
          </button>
          <button
            type="button"
            className={`filter-pill-btn ${statusFilter === "available" ? "active" : ""}`}
            onClick={() => setStatusFilter("available")}
          >
            <span className="legend-dot dot-merah" />
            <span>Tersedia ({stats.available})</span>
          </button>
          <button
            type="button"
            className={`filter-pill-btn ${statusFilter === "dp_booked" ? "active" : ""}`}
            onClick={() => setStatusFilter("dp_booked")}
          >
            <span className="legend-dot dot-biru" />
            <span>DP 50% ({stats.dp_booked})</span>
          </button>
          <button
            type="button"
            className={`filter-pill-btn ${statusFilter === "fully_booked" ? "active" : ""}`}
            onClick={() => setStatusFilter("fully_booked")}
          >
            <span className="legend-dot dot-hitam" />
            <span>Lunas ({stats.fully_booked})</span>
          </button>
        </div>

        {/* 4. KANVAS DENAH SVG INTERAKTIF FIGMA */}
        <section className="svg-map-card">
          <div className="svg-map-header">
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#1e1035" }}>
              Denah Zona Open Tenant
            </span>
            <span style={{ fontSize: "10.5px", fontWeight: 700, color: "#db2777" }}>
              Geser / Ketuk Kotak
            </span>
          </div>

          <div className="svg-scroll-viewport">
            <div ref={svgContainerRef} className="svg-render-canvas" />
          </div>

          <div className="svg-legend-bar">
            <div className="legend-item">
              <span className="legend-dot dot-merah" />
              <span>Merah: Tersedia</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot dot-biru" />
              <span>Biru: DP 50%</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot dot-hitam" />
              <span>Hitam: Lunas</span>
            </div>
          </div>
        </section>

        {/* 5. PANEL DETAIL KAVLING TERPILIH */}
        {activeBooth ? (
          <section className={`booth-selection-card status-${activeBooth.status}`}>
            <div className="booth-sel-top">
              <div>
                <span className="booth-code-badge">KAVLING {activeBooth.code}</span>
                <div className="booth-row-text">{activeBooth.row}</div>
              </div>

              {activeBooth.status === "available" && (
                <span className="status-pill-merah">
                  <CheckCircle2 size={13} />
                  <span>Tersedia</span>
                </span>
              )}
              {activeBooth.status === "dp_booked" && (
                <span className="status-pill-biru">
                  <Clock size={13} />
                  <span>DP 50%</span>
                </span>
              )}
              {activeBooth.status === "fully_booked" && (
                <span className="status-pill-hitam">
                  <Lock size={13} />
                  <span>Lunas</span>
                </span>
              )}
            </div>

            {activeBooth.status === "available" ? (
              <>
                <p className="booth-sel-desc">
                  Tarif sewa <strong>Rp 1.000.000</strong> (bisa DP 50% Rp 500.000).
                  Sudah termasuk tenda 3×3m lengkap dan 2 tiket kru gratis.
                </p>
                <button
                  type="button"
                  className="btn-primary-festival"
                  style={{ marginTop: "12px" }}
                  onClick={handleLanjutOrder}
                >
                  <span>Pesan Kavling {activeBooth.code} di Menu Order</span>
                  <ArrowRight size={18} />
                </button>
              </>
            ) : (
              <p className="booth-sel-desc" style={{ marginTop: "8px" }}>
                Kavling <strong>{activeBooth.code}</strong>{" "}
                {activeBooth.brand ? `(dipesan oleh ${activeBooth.brand})` : ""} sudah
                terkunci. Silakan ketuk kotak berwarna <strong>Merah</strong> lainnya.
              </p>
            )}
          </section>
        ) : (
          <div className="booth-empty-hint">
            <Info size={16} color="#9333ea" />
            <span>
              Ketuk salah satu kotak nomor stan (<strong>A1 – A30</strong>) berwarna{" "}
              <strong>Merah</strong> pada denah di atas untuk memilih kavling dan
              melanjutkan pengisian data usaha di <strong>Menu Order</strong>.
            </span>
          </div>
        )}

        {/* 6. KATALOG 7 FASILITAS TENDA */}
        <div className="section-header-row">
          <h2 className="section-title">Fasilitas Setiap Tenda</h2>
          <span className="section-badge-pink">Geser ke Samping →</span>
        </div>

        <section className="facility-horizontal-row">
          {katalogFasilitas.map((item) => (
            <article
              key={item.id}
              className={`facility-rect-card ${item.gradientClass}`}
            >
              <div className="facility-rect-text">
                <span className="facility-rect-badge">{item.badge}</span>
                <h3 className="facility-rect-title">{item.title}</h3>
                <p className="facility-rect-spec">{item.spec}</p>
              </div>

              <div className="facility-rect-vector">
                <FacilityVectorIcon type={item.id} />
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}