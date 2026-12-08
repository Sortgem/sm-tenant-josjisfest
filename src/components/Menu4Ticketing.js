/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useState, useMemo } from "react";
import {
  MapPin,
  RefreshCw,
  Sparkles,
  QrCode,
  Download,
  Lock,
  CheckCircle2,
  Ticket,
  Search,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Image as ImageIcon
} from "lucide-react";
import { useTenant } from "@/context/TenantContext";

export default function Menu4Ticketing() {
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

  const [searchQuery, setSearchQuery] = useState("");
  const [downloadingType, setDownloadingType] = useState(null); // "qr" | "card" | null

  const logoSrc = assetMap["logo-josjisfest"];
  const stageSrc = assetMap["stage-josjisfest"];
  const gasBaseUrl = process.env.NEXT_PUBLIC_GAS_API_URL || "";

  // 1. Gabungkan & Normalisasi Data 30 Kavling dari Spreadsheet (MASTER_TIKET + Rekap Order Menu)
  const allTickets = useMemo(() => {
    const lookup = {};
    if (Array.isArray(kavlingData)) {
      kavlingData.forEach((item) => {
        const code = String(item.kode_kavling || item.no_tenant || "")
          .toUpperCase()
          .trim();
        if (code) {
          lookup[code] = item;
        }
      });
    }

    return Array.from({ length: 30 }, (_, i) => {
      const code = `A${i + 1}`;
      const kodeUnikDefault = `JJF26${String(i + 1).padStart(4, "0")}`;
      const raw = lookup[code] || {};

      const kodeUnik = raw.kode_unik || kodeUnikDefault;
      const namaBrand = String(raw.nama_brand || "").trim();
      const namaPemesan = String(raw.nama_pemesan || "").trim();
      const tipeBayar = String(raw.tipe_bayar || "Tersedia").trim();
      const qtyGelang = Number(raw.qty_gelang) || 2;

      const rawStatusTiket = String(raw.status_tiket || "").toUpperCase().trim();
      const rawStatusWarna = String(raw.status_warna || "").toLowerCase().trim();

      // Penentuan Status Tiket Aktual
      let statusTiket = "BELUM_TERDAFTAR";
      if (rawStatusTiket === "SUDAH DITUKAR") {
        statusTiket = "SUDAH_DITUKAR";
      } else if (
        rawStatusTiket === "AKTIF" ||
        tipeBayar.toLowerCase() === "lunas" ||
        rawStatusWarna === "fully_booked"
      ) {
        statusTiket = "AKTIF";
      } else if (
        tipeBayar.toLowerCase().includes("dp") ||
        rawStatusWarna === "dp_booked" ||
        namaBrand !== ""
      ) {
        statusTiket = "TERKUNCI";
      }

      const tokenPayload =
        raw.token_payload ||
        `JJF26|TKN-${kodeUnik}|${code}|${namaBrand || "TENANT"}|QTY:${qtyGelang}`;

      const qrImageUrl =
        raw.qr_image_url ||
        (gasBaseUrl
          ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(
              `${gasBaseUrl}?payload=${tokenPayload}`
            )}`
          : "");

      return {
        kodeUnik,
        kodeKavling: code,
        namaBrand,
        namaPemesan,
        tipeBayar,
        qtyGelang,
        statusTiket,
        tokenPayload,
        qrImageUrl
      };
    });
  }, [kavlingData, gasBaseUrl]);

  // Daftar kavling yang sudah memiliki pemesan (Aktif / DP / Ditukar)
  const registeredTickets = useMemo(
    () => allTickets.filter((t) => t.statusTiket !== "BELUM_TERDAFTAR"),
    [allTickets]
  );

  // Tentukan tiket yang sedang ditampilkan di layar utama
  const activeTicket = useMemo(() => {
    const q = searchQuery.trim().toUpperCase();
    if (q) {
      const found = allTickets.find(
        (t) =>
          t.kodeKavling === q ||
          t.kodeUnik.toUpperCase() === q ||
          t.namaBrand.toUpperCase().includes(q)
      );
      if (found) return found;
    }

    if (selectedKavling) {
      const bySelected = allTickets.find(
        (t) => t.kodeKavling === selectedKavling.toUpperCase()
      );
      if (bySelected) return bySelected;
    }

    if (registeredTickets.length > 0) {
      return registeredTickets[0];
    }

    return allTickets[0];
  }, [searchQuery, allTickets, selectedKavling, registeredTickets]);

  // 2. Fungsi Unduh File QR Code Murni (.PNG) langsung dari URL Spreadsheet
  const handleDownloadQrOnly = async () => {
    if (!activeTicket || activeTicket.statusTiket !== "AKTIF" || !activeTicket.qrImageUrl) {
      return;
    }
    setDownloadingType("qr");
    try {
      const response = await fetch(activeTicket.qrImageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      const safeBrand = (activeTicket.namaBrand || "TENANT").replace(/[^a-zA-Z0-9]/g, "_");
      link.download = `QR_JOSJISFEST2026_${activeTicket.kodeKavling}_${safeBrand}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Gagal mengunduh QR PNG:", err);
      window.open(activeTicket.qrImageUrl, "_blank");
    } finally {
      setDownloadingType(null);
    }
  };

  // 3. Fungsi Unduh Kartu E-Ticket Lengkap (.PNG) via HTML5 Canvas
  const handleDownloadFullTicketCard = async () => {
    if (!activeTicket || activeTicket.statusTiket !== "AKTIF" || !activeTicket.qrImageUrl) {
      return;
    }
    setDownloadingType("card");
    try {
      const response = await fetch(activeTicket.qrImageUrl);
      const blob = await response.blob();
      const imgBitmap = await createImageBitmap(blob);

      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 860;
      const ctx = canvas.getContext("2d");

      // Latar Belakang Kartu Ungu - Pink Fanta
      const grad = ctx.createLinearGradient(0, 0, 640, 860);
      grad.addColorStop(0, "#4c1d95");
      grad.addColorStop(0.55, "#86198f");
      grad.addColorStop(1, "#ec4899");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 860);

      // Kartu Putih Bagian Dalam
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(36, 36, 568, 788, 32);
      ctx.fill();

      // Header Teks
      ctx.fillStyle = "#6d28d9";
      ctx.font = "bold 28px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("E-TICKET KRU TENANT", 320, 96);

      ctx.fillStyle = "#db2777";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("JOSJISFEST 2026 • JITUFAST ENTERTAIN", 320, 128);

      // Badge Kavling & Kode Unik
      ctx.fillStyle = "#faf5ff";
      ctx.beginPath();
      ctx.roundRect(72, 152, 496, 86, 18);
      ctx.fill();

      ctx.fillStyle = "#1e1035";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText(
        `KAVLING ${activeTicket.kodeKavling} • ${activeTicket.kodeUnik}`,
        320,
        192
      );

      ctx.fillStyle = "#6b5b84";
      ctx.font = "bold 19px sans-serif";
      ctx.fillText(
        `${activeTicket.namaBrand || "TENANT"} (${activeTicket.qtyGelang} Gelang Kru)`,
        320,
        222
      );

      // Gambar QR Code di Tengah
      ctx.drawImage(imgBitmap, 155, 265, 330, 330);

      // Payload & Instruksi Gate H-1
      ctx.fillStyle = "#1e1035";
      ctx.font = "bold 16px monospace";
      ctx.fillText(activeTicket.tokenPayload, 320, 636);

      ctx.fillStyle = "#059669";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("STATUS: LUNAS 100% (AKTIF)", 320, 682);

      ctx.fillStyle = "#475569";
      ctx.font = "16px sans-serif";
      ctx.fillText("Tunjukkan & scan QR ini di Gerbang Tenant pada H-1", 320, 725);
      ctx.fillText("(Pukul 09.00 – 14.00 WIB) untuk klaim gelang kru.", 320, 750);

      const pngUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = pngUrl;
      const safeBrand = (activeTicket.namaBrand || "TENANT").replace(/[^a-zA-Z0-9]/g, "_");
      link.download = `ETICKET_LENGKAP_${activeTicket.kodeKavling}_${safeBrand}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Gagal merender kartu E-Ticket PNG:", err);
      handleDownloadQrOnly();
    } finally {
      setDownloadingType(null);
    }
  };

  return (
    <div>
      {/* 1. CURVED HEADER (Konsisten dengan Menu 1, 2, dan 3) */}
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
                <span>{userSession ? userSession.name : "Portal E-Ticket Kru"}</span>
              </div>
              <div className="venue-meta-title">Klaim &amp; Unduh QR Code</div>
            </div>
          </div>

          <button
            type="button"
            className="notif-bell-btn"
            title="Sinkronkan Status Tiket dari Spreadsheet"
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
            <div className="hero-tenant-kicker">MASTER TIKET &amp; GATE H-1</div>
            <h1 className="font-more-sugar" style={{ fontSize: "23px", lineHeight: 1.08 }}>
              <span className="grad-jos">Jos</span>
              <span className="grad-jis">Jis</span>
              <span className="grad-fest">Fest </span>
              <span className="grad-2026">2026</span>
            </h1>
            <p className="hero-sub-promoter" style={{ fontSize: "10.5px", marginTop: "2px" }}>
              UNDUH QR .PNG UNTUK PENUKARAN GELANG KRU
            </p>
          </div>

          <span className="hero-tag-open" style={{ flexShrink: 0 }}>
            {registeredTickets.length} TENANT
          </span>
        </section>

        {/* 3. PENCARIAN / PILIH KAVLING DARI SPREADSHEET */}
        <section className="ticket-lookup-box">
          <div className="ticket-search-row">
            <div className="pill-input-wrap" style={{ flex: 1, padding: "10px 14px" }}>
              <Search size={16} color="#9333ea" />
              <input
                type="text"
                placeholder="Cari Kavling (A2), Kode (JJF260002), atau Brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="ticket-kavling-select"
              value={activeTicket.kodeKavling}
              onChange={(e) => {
                setSearchQuery("");
                setSelectedKavling(e.target.value);
              }}
            >
              {allTickets.map((t) => (
                <option key={t.kodeKavling} value={t.kodeKavling}>
                  {t.kodeKavling} {t.namaBrand ? `- ${t.namaBrand}` : "(Kosong)"}
                </option>
              ))}
            </select>
          </div>

          {/* Shortcut Pill untuk Kavling yang Sudah Terdaftar */}
          {registeredTickets.length > 0 && (
            <div className="registered-pills-strip">
              {registeredTickets.map((item) => (
                <button
                  key={item.kodeKavling}
                  type="button"
                  className={`reg-booth-chip ${
                    activeTicket.kodeKavling === item.kodeKavling ? "active" : ""
                  }`}
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedKavling(item.kodeKavling);
                  }}
                >
                  <span>{item.kodeKavling}</span>
                  <span
                    className={`chip-status-dot ${
                      item.statusTiket === "AKTIF"
                        ? "dot-green"
                        : item.statusTiket === "SUDAH_DITUKAR"
                        ? "dot-gray"
                        : "dot-amber"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 4. KARTU E-TICKET UTAMA (BOARDING PASS FESTIVAL) */}
        <section className="eticket-pass-card">
          {/* Bagian Atas Tiket */}
          <div className="eticket-top-band">
            <div>
              <span className="eticket-code-tag">{activeTicket.kodeUnik}</span>
              <h2 className="eticket-brand-title">
                {activeTicket.namaBrand || `Kavling ${activeTicket.kodeKavling} (Belum Dipesan)`}
              </h2>
              <p className="eticket-pic-sub">
                {activeTicket.namaPemesan
                  ? `PIC: ${activeTicket.namaPemesan} • Skema ${activeTicket.tipeBayar}`
                  : "Silakan lakukan reservasi melalui Menu Order terlebih dahulu"}
              </p>
            </div>

            <div className="eticket-booth-badge">
              <span>STAN</span>
              <strong>{activeTicket.kodeKavling}</strong>
            </div>
          </div>

          {/* Garis Sobekan Tiket (Notch) */}
          <div className="eticket-perforation">
            <span className="notch-left" />
            <div className="perforation-dashed-line" />
            <span className="notch-right" />
          </div>

          {/* Bagian Tengah: QR Code dari Spreadsheet atau Status Terkunci */}
          <div className="eticket-qr-body">
            {activeTicket.statusTiket === "AKTIF" && (
              <>
                <div className="status-banner-aktif">
                  <CheckCircle2 size={16} />
                  <span>TIKET AKTIF • SIAP DIPINDAI DI GERBANG H-1</span>
                </div>

                <div className="qr-frame-box">
                  <img
                    src={activeTicket.qrImageUrl}
                    alt={`QR Code ${activeTicket.kodeKavling}`}
                    className="qr-spreadsheet-img"
                  />
                </div>

                <div className="qr-payload-caption">{activeTicket.tokenPayload}</div>

                {/* Info Hak Gelang Kru */}
                <div className="wristband-quota-pill">
                  <Ticket size={16} color="#db2777" />
                  <span>
                    Hak Akses: <strong>{activeTicket.qtyGelang} Gelang Kru</strong> (2 Gratis +{" "}
                    {Math.max(0, activeTicket.qtyGelang - 2)} Add-on)
                  </span>
                </div>

                {/* Tombol Unduh .PNG */}
                <div className="qr-download-actions">
                  <button
                    type="button"
                    className="btn-primary-festival"
                    style={{ marginTop: 0 }}
                    disabled={downloadingType !== null}
                    onClick={handleDownloadQrOnly}
                  >
                    <Download size={18} />
                    <span>
                      {downloadingType === "qr"
                        ? "Mengunduh QR..."
                        : "Download QR Code (.PNG)"}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="btn-download-fullcard"
                    disabled={downloadingType !== null}
                    onClick={handleDownloadFullTicketCard}
                  >
                    <ImageIcon size={17} />
                    <span>
                      {downloadingType === "card"
                        ? "Menyiapkan Kartu..."
                        : "Unduh Kartu E-Ticket Lengkap (.PNG)"}
                    </span>
                  </button>
                </div>
              </>
            )}

            {activeTicket.statusTiket === "TERKUNCI" && (
              <div className="qr-locked-state">
                <div className="locked-icon-circle">
                  <Lock size={30} color="#d97706" />
                </div>
                <h3>QR Code Masih Terkunci (DP 50%)</h3>
                <p>
                  Kavling <strong>{activeTicket.kodeKavling}</strong> tercatat baru membayar{" "}
                  <strong>DP 50%</strong>. Sesuai regulasi JosJisFest 2026, QR Code E-Ticket
                  hanya diterbitkan setelah pelunasan <strong>100% (maksimal H-7)</strong>.
                </p>
                <button
                  type="button"
                  className="btn-primary-festival"
                  style={{ marginTop: "12px" }}
                  onClick={() => setActiveTab("menu3")}
                >
                  <span>Ke Menu Order untuk Konfirmasi</span>
                  <ArrowRight size={17} />
                </button>
              </div>
            )}

            {activeTicket.statusTiket === "SUDAH_DITUKAR" && (
              <div className="qr-redeemed-state">
                <div className="redeemed-icon-circle">
                  <ShieldCheck size={32} color="#059669" />
                </div>
                <h3>Gelang Kru Sudah Ditukar</h3>
                <p>
                  E-Ticket untuk <strong>{activeTicket.namaBrand}</strong> ({activeTicket.kodeKavling})
                  sebanyak <strong>{activeTicket.qtyGelang} gelang kru</strong> telah berhasil
                  dipindai dan tercatat di tab <strong>scan gate</strong>.
                </p>
              </div>
            )}

            {activeTicket.statusTiket === "BELUM_TERDAFTAR" && (
              <div className="qr-locked-state">
                <div className="locked-icon-circle" style={{ background: "#f3e8ff" }}>
                  <QrCode size={30} color="#7e22ce" />
                </div>
                <h3>Kavling {activeTicket.kodeKavling} Belum Dipesan</h3>
                <p>
                  Belum ada data transaksi aktif pada nomor stan ini di Spreadsheet{" "}
                  <strong>MASTER_TIKET</strong>. Pilih kavling merah di Layout untuk mendaftar.
                </p>
                <button
                  type="button"
                  className="btn-primary-festival"
                  style={{ marginTop: "12px" }}
                  onClick={() => setActiveTab("menu2")}
                >
                  <span>Pilih Kavling di Menu Layout</span>
                  <ArrowRight size={17} />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 5. PANDUAN VALIDASI GERBANG H-1 & SINKRONISASI MS ACCESS */}
        <section className="gate-info-card">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
            <AlertTriangle size={17} color="#db2777" />
            <h3 style={{ fontSize: "13.5px", fontWeight: 800, color: "#1e1035" }}>
              Alur Pemindaian Gerbang H-1 &amp; Rekap Otomatis
            </h3>
          </div>
          <ul className="gate-rules-list">
            <li>
              <strong>1. Unduh Berkas .PNG:</strong> Simpan gambar QR Code ke galeri HP atau
              cetak pada lembar *loading* H-1 (pukul <strong>09.00 – 14.00 WIB</strong>).
            </li>
            <li>
              <strong>2. Scan via Kamera HP Panitia:</strong> Saat QR dipindai di gerbang,
              sistem otomatis mencatat waktu &amp; jumlah gelang ke tab{" "}
              <strong>scan gate</strong> Spreadsheet dan menolak pemindaian ganda.
            </li>
            <li>
              <strong>3. Sinkronisasi MS Access:</strong> Jalankan makro{" "}
              <strong>mcr_Sinkronisasi_Cloud</strong> di <code>SM-TENANT.accdb</code> untuk
              menarik riwayat penukaran gelang ke tabel lokal.
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}