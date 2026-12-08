/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  MapPin,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronDown
} from "lucide-react";
import { useTenant } from "@/context/TenantContext";

const FACILITY_ITEMS = [
  { id: "tenda", label: "Tenda Kerucut 3×3m", desc: "Rangka besi & terpal putih" },
  { id: "meja", label: "1 Meja Display", desc: "Meja operasional tenant" },
  { id: "kursi", label: "2 Kursi Tenant", desc: "Kursi untuk kru stan" },
  { id: "lampu", label: "Lampu LED 20W", desc: "Penerangan area tenda" },
  { id: "listrik", label: "Stopkontak Listrik", desc: "Daya standar peralatan" },
  { id: "banner", label: "Fascia Name Banner", desc: "Papan nama brand stan" },
  { id: "tiket", label: "Gratis 2 Tiket Kru", desc: "Akses H-1 & hari acara" }
];

function FacilityVectorIcon({ id }) {
  switch (id) {
    case "tenda":
      return (
        <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
          <path d="M20 5L5 17H35L20 5Z" fill="#ec4899" />
          <path d="M9 17V33H31V17" stroke="#6d28d9" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M15 33V23H25V33" stroke="#db2777" strokeWidth="2.2" />
        </svg>
      );
    case "meja":
      return (
        <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
          <rect x="5" y="13" width="30" height="5" rx="2.5" fill="#7e22ce" />
          <path d="M10 18V31M30 18V31" stroke="#ec4899" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "kursi":
      return (
        <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
          <path d="M12 9V22H27" stroke="#6d28d9" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M12 22V32M27 22V32" stroke="#ec4899" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "lampu":
      return (
        <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
          <circle cx="20" cy="17" r="8" fill="#fde047" stroke="#db2777" strokeWidth="2.4" />
          <rect x="16" y="26" width="8" height="6" rx="2" fill="#6d28d9" />
        </svg>
      );
    case "listrik":
      return (
        <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
          <rect x="8" y="8" width="24" height="24" rx="7" fill="#f3e8ff" stroke="#7e22ce" strokeWidth="2.4" />
          <circle cx="16" cy="20" r="2.2" fill="#db2777" />
          <circle cx="24" cy="20" r="2.2" fill="#db2777" />
        </svg>
      );
    case "banner":
      return (
        <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
          <rect x="5" y="11" width="30" height="12" rx="3" fill="#db2777" />
          <path d="M10 23V32M30 23V32" stroke="#6d28d9" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 40 40" width="32" height="32" fill="none">
          <rect x="6" y="11" width="28" height="18" rx="4.5" fill="#6d28d9" />
          <circle cx="20" cy="20" r="4" fill="#fde047" />
        </svg>
      );
  }
}

// Denah SVG Cadangan Otomatis apabila file /assets/layout-tenant-josjisfest.svg belum terbaca
function buildFallbackVenueSvg() {
  const boxes = [];
  for (let i = 0; i < 30; i++) {
    const code = `A${i + 1}`;
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = 24 + col * 92;
    const y = 96 + row * 62;
    boxes.push(`
      <g id="${code}" style="cursor:pointer;">
        <rect x="${x}" y="${y}" width="80" height="48" rx="10" fill="#ef4444" stroke="#b91c1c" stroke-width="2" />
        <text x="${x + 40}" y="${y + 29}" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold">${code}</text>
      </g>
    `);
  }
  return `
    <svg viewBox="0 0 588 424" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="580" height="416" rx="18" fill="#faf5ff" stroke="#e9d5ff" stroke-width="2"/>
      <rect x="114" y="20" width="360" height="48" rx="12" fill="#4c1d95"/>
      <text x="294" y="49" text-anchor="middle" fill="#fde047" font-family="sans-serif" font-size="15" font-weight="bold">MAIN STAGE JOSJISFEST 2026</text>
      ${boxes.join("")}
    </svg>
  `;
}

export default function Menu2Layout() {
  const {
    userSession,
    kavlingData,
    laranganSponsor,
    assetMap,
    assetsReady,
    selectedKavling,
    setSelectedKavling,
    setActiveTab,
    isLoading,
    refreshData
  } = useTenant();

  const [svgMarkup, setSvgMarkup] = useState("");
  const [zoomScale, setZoomScale] = useState(1);
  const svgWrapperRef = useRef(null);
  const pointerStart = useRef({ x: 0, y: 0 });

  const logoSrc = assetMap["logo-josjisfest"];
  const stageSrc = assetMap["stage-josjisfest"];

  // 1. Peta Status 30 Kavling (Merah = Tersedia, Biru = DP 50%, Hitam = Lunas)
  const boothStatusMap = useMemo(() => {
    const map = {};
    for (let i = 1; i <= 30; i++) {
      const code = `A${i}`;
      map[code] = {
        code,
        status: "Tersedia",
        brand: "",
        fillHex: "#ef4444", // Merah = Tersedia
        strokeHex: "#b91c1c",
        isAvailable: true
      };
    }

    if (Array.isArray(kavlingData)) {
      kavlingData.forEach((item) => {
        const code = String(item.kode_kavling || item.no_tenant || "")
          .toUpperCase()
          .trim();
        if (!map[code]) return;

        const rawStatus = String(item.status_warna || item.status || "").toLowerCase();
        const rawTipe = String(item.tipe_bayar || "").toLowerCase();

        if (
          rawStatus.includes("fully") ||
          rawStatus.includes("lunas") ||
          rawStatus.includes("hitam") ||
          rawTipe === "lunas"
        ) {
          map[code] = {
            ...map[code],
            status: "Lunas",
            brand: item.nama_brand || "",
            fillHex: "#18181b", // Hitam = Lunas
            strokeHex: "#09090b",
            isAvailable: false
          };
        } else if (
          rawStatus.includes("dp") ||
          rawStatus.includes("booked") ||
          rawStatus.includes("biru") ||
          rawTipe.includes("dp")
        ) {
          map[code] = {
            ...map[code],
            status: "DP 50%",
            brand: item.nama_brand || "",
            fillHex: "#2563eb", // Biru = DP 50%
            strokeHex: "#1d4ed8",
            isAvailable: false
          };
        }
      });
    }

    return map;
  }, [kavlingData]);

  const availableCount = useMemo(
    () => Object.values(boothStatusMap).filter((b) => b.isAvailable).length,
    [boothStatusMap]
  );

  // 2. Muat File SVG dari Jalur Publik Vercel (/assets/layout-tenant-josjisfest.svg)
  useEffect(() => {
    let active = true;

    async function loadVenueSvg() {
      const candidates = [
        "/assets/layout-tenant-josjisfest.svg",
        assetMap["layout-tenant-josjisfest"],
        "/api/layout-svg"
      ].filter(Boolean);

      for (const url of candidates) {
        try {
          if (typeof url === "string" && url.startsWith("data:image/svg+xml")) {
            const decoded = decodeURIComponent(url.split(",")[1] || "");
            if (active && decoded.includes("<svg")) {
              setSvgMarkup(decoded);
              return;
            }
          }
          const res = await fetch(url);
          if (res.ok) {
            const text = await res.text();
            if (active && text && text.includes("<svg")) {
              setSvgMarkup(text);
              return;
            }
          }
        } catch {
          // Coba sumber berikutnya
        }
      }

      if (active) {
        setSvgMarkup(buildFallbackVenueSvg());
      }
    }

    loadVenueSvg();
    return () => {
      active = false;
    };
  }, [assetMap]);

  // Handler Pilihan Kavling Terpusat (Sinkron antara Dropdown & SVG)
  const handleChooseKavling = useCallback(
    (code) => {
      if (!code) {
        setSelectedKavling("");
        return;
      }
      const info = boothStatusMap[code];
      if (!info) return;
      if (!info.isAvailable) {
        alert(
          `Kavling ${code} sudah terisi (${info.status}${
            info.brand ? ` - ${info.brand}` : ""
          }). Silakan pilih kavling berwarna Merah.`
        );
        return;
      }
      setSelectedKavling(code);
    },
    [boothStatusMap, setSelectedKavling]
  );

  // 3. Sinkronisasi Real-Time Warna & Sorotan Kavling Terpilih pada Gambar SVG
  useEffect(() => {
    const container = svgWrapperRef.current;
    if (!container || !svgMarkup) return;

    const svgEl = container.querySelector("svg");
    if (!svgEl) return;

    svgEl.style.width = "100%";
    svgEl.style.height = "auto";
    svgEl.style.display = "block";
    svgEl.style.touchAction = "manipulation";

    // Agar ketukan jari tidak terhalang teks label A1-A30
    svgEl.querySelectorAll("text, tspan").forEach((txt) => {
      txt.style.pointerEvents = "none";
      txt.style.userSelect = "none";
    });

    const allShapes = Array.from(svgEl.querySelectorAll("rect, path, polygon"));
    const allTexts = Array.from(svgEl.querySelectorAll("text"));
    const cleanups = [];

    for (let i = 1; i <= 30; i++) {
      const code = `A${i}`;
      const info = boothStatusMap[code];
      const isSelected = selectedKavling === code;

      // Cari elemen grup/bentuk berdasarkan ID atau teks label A1-A30
      let targetEl =
        svgEl.querySelector(`#${code}`) ||
        svgEl.querySelector(`#${code.toLowerCase()}`) ||
        svgEl.querySelector(`#kavling-${code}`) ||
        svgEl.querySelector(`#booth-${code}`) ||
        svgEl.querySelector(`[data-kavling="${code}"]`);

      if (!targetEl) {
        const matchedText = allTexts.find(
          (t) => t.textContent && t.textContent.trim().toUpperCase() === code
        );

        if (matchedText) {
          const parentG = matchedText.closest("g");
          const textsInParent = parentG ? parentG.querySelectorAll("text").length : 0;
          const shapesInParent = parentG
            ? parentG.querySelectorAll("rect, path, polygon")
            : [];

          if (parentG && textsInParent === 1 && shapesInParent.length > 0) {
            targetEl = parentG;
          } else {
            // Pencocokan koordinat BBox untuk file SVG hasil ekspor Figma yang terpisah layernya
            try {
              const tBox = matchedText.getBBox();
              const cx = tBox.x + tBox.width / 2;
              const cy = tBox.y + tBox.height / 2;
              targetEl = allShapes.find((sh) => {
                try {
                  const sBox = sh.getBBox();
                  return (
                    sBox.width < 250 &&
                    sBox.height < 250 &&
                    cx >= sBox.x &&
                    cx <= sBox.x + sBox.width &&
                    cy >= sBox.y &&
                    cy <= sBox.y + sBox.height
                  );
                } catch {
                  return false;
                }
              });
            } catch {
              // Abaikan jika BBox tidak tersedia
            }
          }
        }
      }

      if (!targetEl) continue;

      const shapes =
        targetEl.tagName.toLowerCase() === "g"
          ? Array.from(targetEl.querySelectorAll("rect, path, polygon"))
          : [targetEl];

      shapes.forEach((shape) => {
        shape.style.fill = info.fillHex;
        shape.style.stroke = isSelected ? "#fde047" : info.strokeHex;
        shape.style.strokeWidth = isSelected ? "4.5px" : "1.8px";
        shape.style.filter = isSelected
          ? "drop-shadow(0px 0px 8px rgba(250, 204, 21, 0.95))"
          : "none";
        shape.style.transition = "all 0.2s ease";
        shape.style.cursor = info.isAvailable ? "pointer" : "not-allowed";
        shape.style.pointerEvents = "all";
      });

      targetEl.style.cursor = info.isAvailable ? "pointer" : "not-allowed";
      targetEl.style.pointerEvents = "all";

      const onPointerDown = (ev) => {
        pointerStart.current = { x: ev.clientX, y: ev.clientY };
      };

      const onPointerUp = (ev) => {
        const dx = Math.abs(ev.clientX - pointerStart.current.x);
        const dy = Math.abs(ev.clientY - pointerStart.current.y);
        if (dx < 14 && dy < 14) {
          ev.stopPropagation();
          handleChooseKavling(code);
        }
      };

      const onClick = (ev) => {
        ev.stopPropagation();
        handleChooseKavling(code);
      };

      targetEl.addEventListener("pointerdown", onPointerDown);
      targetEl.addEventListener("pointerup", onPointerUp);
      targetEl.addEventListener("click", onClick);

      cleanups.push(() => {
        targetEl.removeEventListener("pointerdown", onPointerDown);
        targetEl.removeEventListener("pointerup", onPointerUp);
        targetEl.removeEventListener("click", onClick);
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [svgMarkup, boothStatusMap, selectedKavling, handleChooseKavling]);

  const activeBoothDetail = selectedKavling ? boothStatusMap[selectedKavling] : null;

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
                <span>{userSession ? userSession.name : "Denah Venue"}</span>
              </div>
              <div className="venue-meta-title">Layout &amp; Fasilitas Tenant</div>
            </div>
          </div>

          <button
            type="button"
            className="notif-bell-btn"
            title="Segarkan Status Kavling"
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
            <div className="hero-tenant-kicker">DENAH VENUE 30 STAN</div>
            <h1 className="font-more-sugar" style={{ fontSize: "23px", lineHeight: 1.08 }}>
              <span className="grad-jos">Jos</span>
              <span className="grad-jis">Jis</span>
              <span className="grad-fest">Fest </span>
              <span className="grad-2026">2026</span>
            </h1>
            <p className="hero-sub-promoter" style={{ fontSize: "10.5px", marginTop: "2px" }}>
              PILIH KAVLING VIA DENAH SVG ATAU DROPDOWN
            </p>
          </div>

          <span className="hero-tag-open" style={{ flexShrink: 0 }}>
            {availableCount}/30 TERSEDIA
          </span>
        </section>

        {/* 3. KARTU DENAH SVG INTERAKTIF + DROPDOWN REAL-TIME */}
        <section className="layout-map-card">
          <div className="legend-status-bar">
            <span className="legend-pill">
              <i style={{ background: "#ef4444" }} /> Tersedia
            </span>
            <span className="legend-pill">
              <i style={{ background: "#2563eb" }} /> DP 50%
            </span>
            <span className="legend-pill">
              <i style={{ background: "#18181b" }} /> Lunas
            </span>

            <div className="zoom-controls-mini">
              <button
                type="button"
                aria-label="Perkecil"
                onClick={() => setZoomScale((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
              >
                <ZoomOut size={14} />
              </button>
              <button
                type="button"
                aria-label="Reset Zoom"
                onClick={() => setZoomScale(1)}
              >
                <RotateCcw size={13} />
              </button>
              <button
                type="button"
                aria-label="Perbesar"
                onClick={() => setZoomScale((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
              >
                <ZoomIn size={14} />
              </button>
            </div>
          </div>

          {/* Area Gambar SVG */}
          <div className="svg-scroll-viewport">
            {svgMarkup ? (
              <div
                ref={svgWrapperRef}
                className="svg-interactive-stage"
                style={{
                  width: `${zoomScale * 100}%`,
                  transition: "width 0.2s ease"
                }}
                dangerouslySetInnerHTML={{ __html: svgMarkup }}
              />
            ) : (
              <div className="svg-loading-box">Memuat denah SVG venue...</div>
            )}
          </div>

          {/* MENU DROPDOWN PILIH KAVLING (TERSINKRON REAL-TIME DENGAN SVG) */}
          <div className="kavling-dropdown-box">
            <label htmlFor="select-kavling-dropdown" className="dropdown-kavling-label">
              Pilih Nomor Kavling (Tersinkron Real-Time dengan Denah):
            </label>
            <div className="dropdown-select-wrapper">
              <select
                id="select-kavling-dropdown"
                className="kavling-realtime-select"
                value={selectedKavling || ""}
                onChange={(e) => handleChooseKavling(e.target.value)}
              >
                <option value="">-- Pilih Nomor Kavling (A1 – A30) --</option>
                {Array.from({ length: 30 }, (_, idx) => {
                  const code = `A${idx + 1}`;
                  const info = boothStatusMap[code];
                  return (
                    <option key={code} value={code} disabled={!info.isAvailable}>
                      {code} —{" "}
                      {info.isAvailable
                        ? "Tersedia (Merah • Rp 1.000.000)"
                        : `${info.status}${info.brand ? ` (${info.brand})` : ""}`}
                    </option>
                  );
                })}
              </select>
              <ChevronDown size={18} color="#6d28d9" className="dropdown-chevron-icon" />
            </div>
          </div>

          {/* KARTU KAVLING TERPILIH */}
          {activeBoothDetail && activeBoothDetail.isAvailable && (
            <div className="selected-booth-banner">
              <div>
                <div style={{ fontSize: "10.5px", fontWeight: 700, color: "#fce7f3" }}>
                  KAVLING TERPILIH DI DENAH
                </div>
                <div style={{ fontSize: "16.5px", fontWeight: 900 }}>
                  Stan {activeBoothDetail.code} • Rp 1.000.000
                </div>
              </div>

              <button
                type="button"
                className="btn-proceed-order"
                onClick={() => setActiveTab("menu3")}
              >
                <span>Lanjut Order</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>

        {/* 4. KATALOG 7 FASILITAS TENANT (7 KARTU PERSEGI PANJANG BERJEJER GAYA AWAL) */}
        <section style={{ marginTop: "16px" }}>
          <h2 className="section-heading-sm">Fasilitas Tenant (Termasuk dalam Sewa)</h2>
          <div className="facility-cards-row">
            {FACILITY_ITEMS.map((item) => (
              <div key={item.id} className="facility-rect-card">
                <div className="facility-icon-circle">
                  <FacilityVectorIcon id={item.id} />
                </div>
                <div className="facility-card-title">{item.label}</div>
                <div className="facility-card-desc">{item.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. PERINGATAN PRODUK LARANGAN SPONSOR */}
        <section className="sponsor-warning-card">
          <div style={{ display: "flex", alignItems: "center", gap: "7px", marginBottom: "6px" }}>
            <AlertTriangle size={16} color="#dc2626" />
            <strong style={{ fontSize: "12.5px", color: "#991b1b" }}>
              Larangan Produk Eksklusif Sponsor
            </strong>
          </div>
          <p style={{ fontSize: "11.5px", color: "#7f1d1d", lineHeight: 1.45 }}>
            Tenant dilarang menjual produk kategori sponsor utama:{" "}
            <strong>
              {Array.isArray(laranganSponsor) && laranganSponsor.length > 0
                ? laranganSponsor.join(", ")
                : "Air Mineral Kemasan, Minuman Isotonik, Es Krim, Rokok, serta QRIS Non-Sponsor"}
            </strong>
            .
          </p>
        </section>

        <button
          type="button"
          className="btn-primary-festival"
          onClick={() => {
            if (!selectedKavling) {
              alert("Silakan pilih nomor kavling melalui denah SVG atau menu Dropdown terlebih dahulu.");
              return;
            }
            setActiveTab("menu3");
          }}
        >
          <CheckCircle2 size={18} />
          <span>
            {selectedKavling
              ? `Lanjut Formulir Order (Kavling ${selectedKavling})`
              : "Pilih Kavling untuk Lanjut Order"}
          </span>
        </button>
      </main>
    </div>
  );
}