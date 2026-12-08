/* eslint-disable @next/next/no-img-element */
"use client";
import React from "react";
import {
  MapPin,
  Bell,
  LogOut,
  Ban,
  Droplets,
  Zap,
  IceCream,
  Cigarette,
  QrCode,
  Ticket,
  Lock,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { useTenant } from "@/context/TenantContext";

function getProhibitedVisual(productName) {
  const name = productName.toLowerCase();
  if (name.includes("air") || name.includes("mineral")) {
    return { icon: <Droplets size={26} color="#0284c7" />, sub: "Eksklusif Sponsor" };
  }
  if (name.includes("pocari") || name.includes("isotonik")) {
    return { icon: <Zap size={26} color="#2563eb" />, sub: "Minuman Resmi" };
  }
  if (name.includes("ice") || name.includes("es krim") || name.includes("cream")) {
    return { icon: <IceCream size={26} color="#ec4899" />, sub: "Sponsor Utama" };
  }
  if (name.includes("rokok") || name.includes("tembakau")) {
    return { icon: <Cigarette size={26} color="#7c3aed" />, sub: "Area Terbatas" };
  }
  return { icon: <QrCode size={26} color="#db2777" />, sub: "Aturan Resmi" };
}

export default function Menu1Beranda() {
  const {
    userSession,
    logoutUser,
    kavlingData,
    laranganSponsor,
    assetMap,
    assetsReady,
    isRegulasiAgreed,
    setIsRegulasiAgreed,
    setActiveTab,
    isLoading
  } = useTenant();

  const logoSrc = assetMap["logo-josjisfest"];
  const stageSrc = assetMap["stage-josjisfest"];

  // 5 Poin Ketentuan Umum (Foto Full-Bleed Satu Kartu Penuh ala "Deals for you")
  const daftarKetentuan = [
    {
      id: "venue",
      kicker: "TITIK LOKASI ACARA",
      headline: "Venue JosJisFest (Dinamis)",
      desc: "Lokasi di Ponorogo mengikuti ketetapan resmi promotor JituFast.",
      codePill: "PONOROGO",
      accentPill: "Info Resmi",
      // Poin 1 menggunakan foto tenda (ketentuan-venue / tenda / tenant 1)
      photo: assetMap["ketentuan-venue"] || stageSrc
    },
    {
      id: "kategori",
      kicker: "KURASI KATEGORI MENU",
      headline: "Maks. 4 Produk Sejenis",
      desc: "Kuota dibatasi 4 stan per jenis menu & posisi diatur menyebar.",
      codePill: "ZONA MENYEBAR",
      accentPill: "30 Tenda",
      photo: assetMap["ketentuan-kategori"] || stageSrc
    },
    {
      id: "listrik",
      kicker: "KAPASITAS KELISTRIKAN",
      headline: "Batas Daya 2A / 900W",
      desc: "1 terminal sharing 2 tenda. Tambah daya dikenakan biaya ekstra.",
      codePill: "MCB 2 AMPERE",
      accentPill: "Lampu 20W",
      photo: assetMap["ketentuan-listrik"] || stageSrc
    },
    {
      id: "pelunasan",
      kicker: "PELUNASAN & BRANDING",
      headline: "Deadline Wajib H-7",
      desc: "Batas pelunasan DP 50% & setor logo Fascia (batal = DP hangus).",
      codePill: "REFUND MAX 50%",
      accentPill: "H-7",
      photo: assetMap["ketentuan-pelunasan"] || stageSrc
    },
    {
      id: "loading",
      kicker: "LOADING & KLAIM GELANG",
      headline: "H-1 Pukul 09.00–14.00",
      desc: "Scan QR di lokasi untuk ambil 2 tiket kru gratis (non-konser).",
      codePill: "ADD-ON @100RB",
      accentPill: "2 Free Pass",
      photo: assetMap["ketentuan-loading"] || stageSrc
    }
  ];

  const totalKavling = 30;
  const terisiCount = kavlingData.filter(
    (item) => item.status_warna === "Fully_Booked" || item.status_warna === "DP_Booked"
  ).length;
  const tersediaCount = totalKavling - terisiCount;
  const persentaseTersedia = Math.round((tersediaCount / totalKavling) * 100);

  const handleLanjutKeLayout = () => {
    if (!isRegulasiAgreed) return;
    setActiveTab("menu2");
  };

  return (
    <div>
      {/* 1. PERSEGI PANJANG MELENGKUNG ATAS + FOTO STAGE TRANSPARAN */}
      <header className="festival-header">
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
                <span>
                  {userSession ? `${userSession.name} (${userSession.provider})` : "Venue Dinamis"}
                </span>
              </div>
              <div className="venue-meta-title">Venue JosJisFest • Ponorogo</div>
            </div>
          </div>

          <div className="header-actions-group">
            <button
              type="button"
              className="notif-bell-btn"
              title="Cek Status Kuota"
              onClick={() =>
                alert(
                  `Kuota Live: Tersedia ${tersediaCount} dari 30 kavling tenda di Venue JosJisFest.`
                )
              }
            >
              <Bell size={18} />
              <span className="notif-dot" />
            </button>

            <button
              type="button"
              className="notif-bell-btn"
              title="Keluar Akun"
              onClick={logoutUser}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </header>

      <main className="content-body">
        {/* 2. KOTAK PERSEGI PANJANG HERO (Gradasi Halus + Logo PNG Transparan + Font More Sugar) */}
        <section className="hero-promo-card">
          <div className="hero-png-logo-box">
            {assetsReady && logoSrc ? (
              <img src={logoSrc} alt="Logo JosJisFest PNG" />
            ) : (
              <span className="font-more-sugar" style={{ fontSize: "16px", textAlign: "center" }}>
                <span className="grad-jos">Jos</span>
                <span className="grad-jis">Jis</span>
              </span>
            )}
          </div>

          <div className="hero-text-area">
            <div className="hero-tenant-kicker">OPEN TENANT</div>
            <h1 className="font-more-sugar hero-main-title">
              <span className="grad-jos">Jos</span>
              <span className="grad-jis">Jis</span>
              <span className="grad-fest">Fest </span>
              <span className="grad-2026">2026</span>
            </h1>
            <p className="hero-sub-promoter">JITU FAST ENTERTAIN</p>
            <div className="hero-badge-row">
              <span className="hero-tag-open">OPEN REGISTRATION</span>
              <span className="hero-tag-year">PONOROGO</span>
            </div>
          </div>
        </section>

        {/* 3. METRIK BERWARNA (30/30 & Rp 1.000.000) */}
        <section className="festival-metrics-wrapper">
          <div className="metrics-top-grid">
            <div className="metric-ticket-card metric-purple">
              <div className="metric-header-line">
                <span className="metric-kicker">KUOTA TENDA</span>
                <Sparkles size={14} color="#facc15" />
              </div>
              <div className="metric-big-number">
                {isLoading ? ".../30" : `${tersediaCount}/30`}
              </div>
              <div>
                <div className="metric-sub-caption">Kavling Tersedia</div>
                <div className="metric-progress-track">
                  <div
                    className="metric-progress-fill"
                    style={{ width: `${persentaseTersedia}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="metric-ticket-card metric-pink">
              <div className="metric-header-line">
                <span className="metric-kicker">TARIF SEWA</span>
                <span className="metric-sticker-pill">DP 50%</span>
              </div>
              <div className="metric-big-number">Rp 1.000.000</div>
              <div className="metric-sub-caption">
                Flat Semua Titik • DP Rp 500rb
              </div>
            </div>
          </div>

          <div className="metric-crew-strip">
            <div className="crew-strip-left">
              <div className="crew-icon-badge">
                <Ticket size={18} />
              </div>
              <div>
                <div className="crew-strip-title">Gratis 2 Tiket Akses Kru</div>
                <div className="crew-strip-sub">Tenda 3x3m + Meja, 2 Kursi &amp; Fascia</div>
              </div>
            </div>
            <span className="crew-addon-tag">+Add-on Max 8</span>
          </div>
        </section>

        {/* 4. PRODUK LARANGAN SPONSOR */}
        <div className="section-header-row">
          <h2 className="section-title">Larangan Produk Sponsor</h2>
          <span className="section-badge-pink">Wajib Dipatuhi</span>
        </div>

        <section className="prohibited-scroll-row">
          {laranganSponsor.map((produk, index) => {
            const visual = getProhibitedVisual(produk);
            return (
              <div key={index} className="prohibited-item-card">
                <span className="ban-corner-tag">DILARANG</span>
                <div className="prohibited-visual-circle">
                  {visual.icon}
                  <span className="prohibited-slash-badge">
                    <Ban size={11} strokeWidth={3} />
                  </span>
                </div>
                <div className="prohibited-item-name">{produk}</div>
                <div className="prohibited-item-sub">{visual.sub}</div>
              </div>
            );
          })}
        </section>

        {/* 5. KETENTUAN UMUM (Foto Full-Bleed Satu Kartu Penuh seperti "Deals For You") */}
        <div className="section-header-row">
          <h2 className="section-title">Ketentuan Umum</h2>
          <span className="section-badge-pink">5 Poin Utama</span>
        </div>

        <section className="deals-vertical-list">
          {daftarKetentuan.map((item) => (
            <article key={item.id} className="deal-fullbleed-card">
              {/* Foto Mengisi 100% Kartu Persegi Panjang Melengkung (Opacity 100%) */}
              {assetsReady && item.photo && (
                <img
                  src={item.photo}
                  alt={item.headline}
                  className="deal-fullbleed-img"
                />
              )}
              {/* Bayangan lembut hanya di balik teks kiri agar foto penuh tetap jernih */}
              <div className="deal-text-readability-shade" />

              <div className="deal-fullbleed-content">
                <div className="deal-kicker">{item.kicker}</div>
                <h3 className="deal-headline">{item.headline}</h3>
                <p className="deal-short-desc">{item.desc}</p>
                <div className="deal-bottom-pills">
                  <span className="deal-code-pill">{item.codePill}</span>
                  <span className="deal-accent-pill">{item.accentPill}</span>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* 6. KOTAK PERSETUJUAN TERKUNCI */}
        <section className="gatekeeper-card">
          <label className="gatekeeper-check-row">
            <input
              type="checkbox"
              className="gatekeeper-checkbox"
              checked={isRegulasiAgreed}
              onChange={(e) => setIsRegulasiAgreed(e.target.checked)}
            />
            <span>
              Saya menyetujui seluruh aturan <strong>Venue JosJisFest</strong>,
              mematuhi larangan produk sponsor, serta ketentuan pelunasan H-7 dari{" "}
              <strong>JituFast Entertain</strong>.
            </span>
          </label>

          <button
            type="button"
            className="btn-primary-festival"
            disabled={!isRegulasiAgreed}
            onClick={handleLanjutKeLayout}
          >
            {isRegulasiAgreed ? (
              <>
                <span>Lanjut Lihat Denah Kavling</span>
                <ArrowRight size={18} />
              </>
            ) : (
              <>
                <Lock size={16} />
                <span>Centang Persetujuan untuk Membuka</span>
              </>
            )}
          </button>
        </section>
      </main>
    </div>
  );
}