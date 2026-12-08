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
  Hand
} from "lucide-react";
import { useTenant } from "@/context/TenantContext";

const FACILITY_ITEMS = [
  { id: "tenda", label: "Tenda Kerucut 3x3m", desc: "Rangka besi & terpal putih bersih" },
  { id: "meja", label: "1 Meja Display", desc: "Ukuran standar operasional stan" },
  { id: "kursi", label: "2 Kursi Tenant", desc: "Kursi lipat/plastik untuk kru" },
  { id: "lampu", label: "Lampu LED 20W", desc: "Penerangan malam area stan" },
  { id: "listrik", label: "Stopkontak Listrik", desc: "Daya standar peralatan ringan" },
  { id: "banner", label: "Fascia Name Banner", desc: "Papan nama brand di atas tenda" },
  { id: "tiket", label: "Gratis 2 Tiket Kru", desc: "Akses masuk area tenant H-1 & H-Day" }
];

function FacilityVectorIcon({ id }) {
  switch (id) {
    case "tenda":
      return (
        <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
          <path d="M18 4L5 15H31L18 4Z" fill="#ec4899" />
          <path d="M8 15V30H28V15" stroke="#6d28d9" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M14 30V21H22V30" stroke="#db2777" strokeWidth="2.2" />
        </svg>
      );
    case "meja":
      return (
        <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
          <rect x="4" y="12" width="28" height="4.5" rx="2" fill="#7e22ce" />
          <path d="M8 16.5V28M28 16.5V28" stroke="#ec4899" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "kursi":
      return (
        <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
          <path d="M11 8V20H24" stroke="#6d28d9" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M11 20V29M24 20V29" stroke="#ec4899" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "lampu":
      return (
        <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
          <circle cx="18" cy="15" r="7" fill="#fde047" stroke="#db2777" strokeWidth="2.2" />
          <rect x="14.5" y="23" width="7" height="5" rx="1.5" fill="#6d28d9" />
        </svg>
      );
    case "listrik":
      return (
        <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
          <rect x="7" y="7" width="22" height="22" rx="6" fill="#f3e8ff" stroke="#7e22ce" strokeWidth="2.2" />
          <circle cx="14" cy="18" r="2" fill="#db2777" />
          <circle cx="22" cy="18" r="2" fill="#db2777" />
        </svg>
      );
    case "banner":
      return (
        <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
          <rect x="4" y="10" width="28" height="11" rx="3" fill="#db2777" />
          <path d="M9 21V29M27 21V29" stroke="#6d28d9" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
          <rect x="5" y="10" width="26" height="16" rx="4" fill="#6d28d9" />
          <circle cx="18" cy="18" r="3.5" fill="#fde047" />
        </svg>
      );
  }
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
  const pointerDownInfo = useRef({ x: 0, y: 0, time: 0 });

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
        textHex: "#ffffff",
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
            textHex: "#ffffff",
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
            textHex: "#ffffff",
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

  // 2. Muat File SVG Denah dari API Lokal
  useEffect(() => {
    let active = true;
    fetch("/api/layout-svg")
      .then((res) => (res.ok ? res.text() : ""))
      .then((text) => {
        if (active && text && text.includes("<svg")) {
          setSvgMarkup(text);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Handler Pemilihan Kavling Terpusat (Dipakai oleh SVG maupun Tombol Grid HP)
  const handleSelectBooth = useCallback(
    (code) => {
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

  // 3. Warnai Kotak SVG & Pasang Event Sentuh HP Langsung pada Setiap Kavling A1-A30
  useEffect(() => {
    const container = svgWrapperRef.current;
    if (!container || !svgMarkup) return;

    const svgEl = container.querySelector("svg");
    if (!svgEl) return;

    svgEl.style.width = "100%";
    svgEl.style.height = "auto";
    svgEl.style.touchAction = "manipulation";

    // Matikan pointer-events pada semua teks & tspan di dalam SVG agar ketukan jari tidak terblokir label
    svgEl.querySelectorAll("text, tspan").forEach((txt) => {
      txt.style.pointerEvents = "none";
      txt.style.userSelect = "none";
    });

    const cleanups = [];

    for (let i = 1; i <= 30; i++) {
      const code = `A${i}`;
      const info = boothStatusMap[code];
      const isSelected = selectedKavling === code;

      // Cari elemen berdasarkan ID (A1, booth-A1, kavling-A1) atau teks label di dalamnya
      let targetEl =
        svgEl.querySelector(`#${code}`) ||
        svgEl.querySelector(`#booth-${code}`) ||
        svgEl.querySelector(`#kavling-${code}`) ||
        svgEl.querySelector(`[data-kavling="${code}"]`);

      if (!targetEl) {
        const texts = Array.from(svgEl.querySelectorAll("text"));
        const matchedText = texts.find(
          (t) => t.textContent && t.textContent.trim().toUpperCase() === code
        );
        if (matchedText && matchedText.parentElement) {
          targetEl = matchedText.parentElement;
        }
      }

      if (!targetEl) continue;

      // Terapkan warna status (Merah / Biru / Hitam) & sorotan emas jika sedang dipilih
      const shapes =
        targetEl.tagName.toLowerCase() === "g"
          ? Array.from(targetEl.querySelectorAll("rect, path, polygon"))
          : [targetEl];

      shapes.forEach((shape) => {
        shape.style.fill = info.fillHex;
        shape.style.stroke = isSelected ? "#fde047" : info.strokeHex;
        shape.style.strokeWidth = isSelected ? "4px" : "1.5px";
        shape.style.cursor = info.isAvailable ? "pointer" : "not-allowed";
        shape.style.pointerEvents = "all";
        shape.style.touchAction = "manipulation";
      });

      targetEl.style.cursor = info.isAvailable ? "pointer" : "not-allowed";
      targetEl.style.pointerEvents = "all";
      targetEl.style.touchAction = "manipulation";

      // Deteksi sentuhan mobile (pointerdown -> pointerup dengan toleransi geser jari)
      const onPointerDown = (ev) => {
        pointerDownInfo.current = {
          x: ev.clientX,
          y: ev.clientY,
          time: Date.now()
        };
      };

      const onPointerUp = (ev) => {
        const dx = Math.abs(ev.clientX - pointerDownInfo.current.x);
        const dy = Math.abs(ev.clientY - pointerDownInfo.current.y);
        if (dx < 14 && dy < 14) {
          ev.stopPropagation();
          handleSelectBooth(code);
        }
      };

      const onClickFallback = (ev) => {
        ev.stopPropagation();
        handleSelectBooth(code);
      };

      targetEl.addEventListener("pointerdown", onPointerDown);
      targetEl.addEventListener("pointerup", onPointerUp);
      targetEl.addEventListener("click", onClickFallback);

      cleanups.push(() => {
        targetEl.removeEventListener("pointerdown", onPointerDown);
        targetEl.removeEventListener("pointerup", onPointerUp);
        targetEl.removeEventListener("click", onClickFallback);
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [svgMarkup, boothStatusMap, selectedKavling, handleSelectBooth]);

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
              <div className="venue-meta-title">Pilih Kavling Tenant</div>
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
        {/* 2. MINI HERO + INDIKATOR KUOTA */}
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
              KETUK KAVLING PADA DENAH ATAU TOMBOL NOMOR DI BAWAH
            </p>
          </div>

          <span className="hero-tag-open" style={{ flexShrink: 0 }}>
            {availableCount}/30 TERSEDIA
          </span>
        </section>

        {/* 3. DENAH SVG INTERAKTIF + KONTROL ZOOM */}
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

          {/* PANEL PILIH CEPAT RAMAH SENTUHAN HP (A1 - A30) */}
          <div className="quick-booth-picker">
            <div className="quick-picker-header">
              <Hand size={14} color="#db2777" />
              <span>Pilih Cepat Nomor Kavling (Tap Langsung):</span>
            </div>

            <div className="booth-touch-grid">
              {Array.from({ length: 30 }, (_, idx) => {
                const code = `A${idx + 1}`;
                const booth = boothStatusMap[code];
                const isSelected = selectedKavling === code;
                const stateClass =
                  booth.status === "Lunas"
                    ? "booth-lunas"
                    : booth.status === "DP 50%"
                    ? "booth-dp"
                    : "booth-tersedia";

                return (
                  <button
                    key={code}
                    type="button"
                    className={`booth-touch-btn ${stateClass} ${isSelected ? "selected" : ""}`}
                    onClick={() => handleSelectBooth(code)}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          </div>

          {/* KARTU KAVLING TERPILIH & TOMBOL LANJUT ORDER */}
          {activeBoothDetail && activeBoothDetail.isAvailable && (
            <div className="selected-booth-banner">
              <div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#fce7f3" }}>
                  KAVLING DIPILIH
                </div>
                <div style={{ fontSize: "17px", fontWeight: 900 }}>
                  Stan {activeBoothDetail.code} • Rp 1.000.000
                </div>
              </div>

              <button
                type="button"
                className="btn-proceed-order"
                onClick={() => setActiveTab("menu3")}
              >
                <span>Pesan Stan</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>

        {/* 4. KATALOG 7 FASILITAS TENANT (VEKTOR BERSIH) */}
        <section style={{ marginTop: "16px" }}>
          <h2 className="section-heading-sm">Fasilitas Termasuk dalam Sewa Stan</h2>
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
              alert("Silakan ketuk salah satu nomor kavling berwarna Merah terlebih dahulu.");
              return;
            }
            setActiveTab("menu3");
          }}
        >
          <CheckCircle2 size={18} />
          <span>
            {selectedKavling
              ? `Lanjut Formulir Order (Kavling ${selectedKavling})`
              : "Pilih Kavling Merah untuk Lanjut"}
          </span>
        </button>
      </main>
    </div>
  );
}