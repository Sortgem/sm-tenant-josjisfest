/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useState, useMemo } from "react";
import {
  MapPin,
  Sparkles,
  User,
  Store,
  Tag,
  Phone,
  Mail,
  CreditCard,
  Wallet,
  Copy,
  Check,
  UploadCloud,
  FileCheck2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Send,
  FileText,
  QrCode,
  AlertCircle,
  Loader2
} from "lucide-react";
import { useTenant } from "@/context/TenantContext";

const KATEGORI_OPTIONS = ["Makanan", "Minuman", "Retail", "Aksesoris", "Lainnya"];

const BANK_OPTIONS = [
  { id: "Transfer Bank BRI", label: "Transfer Bank BRI", tag: "BRI" }
];

const EWALLET_OPTIONS = [
  { id: "DANA", label: "DANA", tag: "E-Wallet" },
  { id: "GoPay", label: "GoPay", tag: "E-Wallet" }
];

const RULES_TENANT_ITEMS = [
  "Saya mematuhi seluruh regulasi promotor JituFast Entertain serta larangan menjual produk sponsor eksklusif (air mineral kemasan, isotonik, es krim, rokok, dan QRIS non-sponsor).",
  "Saya bersedia mematuhi jadwal operasional acara, jadwal loading barang H-1 (pukul 09.00–14.00 WIB), serta tata letak kavling yang ditetapkan panitia.",
  "Saya tidak akan mengambil, memindahkan, atau menggunakan fasilitas fisik milik stan/kavling lain di luar hak tenda saya.",
  "Saya memahami ketentuan pembatalan & pelunasan maksimal H-7 acara; apabila melewati tenggat H-7 atau batal sepihak, seluruh dana yang masuk hangus dan menjadi hak penuh promotor.",
  "Saya menyatakan data pendaftaran dan bukti transfer ini sah secara hukum serta menyetujui seluruh syarat dan ketentuan SM-TENANT JosJisFest 2026."
];

function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  }).format(angka);
}

function compressReceiptImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxWidth = 1000;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        const base64Only = dataUrl.split(",")[1];
        resolve({
          previewUrl: dataUrl,
          base64: base64Only,
          mimetype: "image/jpeg",
          filename: file.name.replace(/\.[^/.]+$/, "") + ".jpg"
        });
      };
      img.onerror = () => reject(new Error("Gagal memproses file gambar."));
      img.src = event.target.result;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file bukti bayar."));
    reader.readAsDataURL(file);
  });
}

export default function Menu3Order() {
  const {
    userSession,
    kavlingData,
    assetMap,
    assetsReady,
    selectedKavling,
    setSelectedKavling,
    setActiveTab,
    refreshData
  } = useTenant();

  const [step, setStep] = useState(1); // 1 | 2 | 3
  const [copiedRek, setCopiedRek] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);

  // Halaman 1: Identitas Usaha & Kavling
  const [kodeKavling, setKodeKavling] = useState(() => selectedKavling || "");
  const [tipePembayaran, setTipePembayaran] = useState("Lunas");
  const [namaPemesan, setNamaPemesan] = useState(() => userSession?.name || "");
  const [namaBrand, setNamaBrand] = useState("");
  const [jenisUsaha, setJenisUsaha] = useState("Makanan");
  const [jenisUsahaLainnya, setJenisUsahaLainnya] = useState("");
  const [nomorWa, setNomorWa] = useState("");
  const [alamatEmail, setAlamatEmail] = useState(() => userSession?.email || "");

  // Halaman 2: Tagihan, Metode Transfer & Bukti Bayar
  const [qtyAddon, setQtyAddon] = useState(0);
  const [metodePembayaran, setMetodePembayaran] = useState("Transfer Bank BRI");
  const [receiptData, setReceiptData] = useState(null);

  // Halaman 3: Rules Tenant (5 Checklist Wajib)
  const [rulesChecks, setRulesChecks] = useState([false, false, false, false, false]);

  const logoSrc = assetMap["logo-josjisfest"];
  const stageSrc = assetMap["stage-josjisfest"];

  // Detail Rekening / Nomor Tujuan Dinamis sesuai Pilihan Metode Pembayaran
  const paymentDestination = useMemo(() => {
    if (metodePembayaran === "Transfer Bank BRI") {
      return {
        headerLabel: "TRANSFER BANK BRI",
        accountNumber: "649901038243536",
        accountHolder: "a.n. TOMY ADITYA KUSUMA"
      };
    }
    return {
      headerLabel: `E-WALLET ${metodePembayaran.toUpperCase()}`,
      accountNumber: "089679262167",
      accountHolder: "a.n. TOMY ADITYA KUSUMA"
    };
  }, [metodePembayaran]);

  const boothList = useMemo(() => {
    const statusLookup = {};
    if (Array.isArray(kavlingData)) {
      kavlingData.forEach((item) => {
        const code = String(item.kode_kavling || item.no_tenant || item.id || "")
          .toUpperCase()
          .trim();
        const raw = String(item.status_warna || item.status || "").toLowerCase();
        if (raw.includes("fully") || raw.includes("lunas") || raw.includes("hitam")) {
          statusLookup[code] = "Lunas";
        } else if (raw.includes("dp") || raw.includes("booked") || raw.includes("biru")) {
          statusLookup[code] = "DP 50%";
        } else {
          statusLookup[code] = "Tersedia";
        }
      });
    }

    return Array.from({ length: 30 }, (_, i) => {
      const code = `A${i + 1}`;
      const status = statusLookup[code] || "Tersedia";
      return { code, status, isLocked: status !== "Tersedia" };
    });
  }, [kavlingData]);

  const biayaSewaDasar = tipePembayaran === "Lunas" ? 1000000 : 500000;
  const biayaAddon = qtyAddon * 100000;
  const nominalTagihanSekarang = biayaSewaDasar + biayaAddon;
  const totalKeseluruhanSewa = 1000000 + biayaAddon;
  const sisaPelunasanH7 = totalKeseluruhanSewa - nominalTagihanSekarang;

  const allRulesChecked = rulesChecks.every(Boolean);

  const handleSelectKavlingChange = (e) => {
    const val = e.target.value;
    setKodeKavling(val);
    setSelectedKavling(val);
  };

  const handleCopyRekening = () => {
    navigator.clipboard.writeText(paymentDestination.accountNumber);
    setCopiedRek(true);
    setTimeout(() => setCopiedRek(false), 2000);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Harap unggah berkas gambar bukti transfer (JPG, PNG, atau WEBP).");
      return;
    }
    try {
      const compressed = await compressReceiptImage(file);
      setReceiptData(compressed);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleRule = (idx) => {
    setRulesChecks((prev) => prev.map((item, i) => (i === idx ? !item : item)));
  };

  const handleNextToStep2 = (e) => {
    e.preventDefault();
    if (!kodeKavling) {
      alert("Silakan pilih nomor kavling (A1 – A30) yang tersedia.");
      return;
    }
    const chosen = boothList.find((b) => b.code === kodeKavling);
    if (chosen?.isLocked) {
      alert(`Kavling ${kodeKavling} sudah terisi (${chosen.status}). Pilih kavling lain.`);
      return;
    }
    if (!namaPemesan.trim() || !namaBrand.trim() || !nomorWa.trim() || !alamatEmail.trim()) {
      alert("Lengkapi seluruh kolom identitas pemesan, nama brand, WhatsApp, dan email.");
      return;
    }
    if (jenisUsaha === "Lainnya" && !jenisUsahaLainnya.trim()) {
      alert("Tuliskan rincian kategori usaha Anda pada kolom Jenis Usaha Lainnya.");
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNextToStep3 = () => {
    if (!receiptData) {
      alert("Wajib mengunggah foto/tangkapan layar bukti transfer sebelum melanjutkan.");
      return;
    }
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitOrder = async () => {
    if (!allRulesChecked || isSubmitting) return;

    const baseUrl = process.env.NEXT_PUBLIC_GAS_API_URL;
    if (!baseUrl) {
      alert("URL Google Apps Script belum terpasang di .env.local.");
      return;
    }

    setIsSubmitting(true);
    const finalKategori =
      jenisUsaha === "Lainnya" ? jenisUsahaLainnya.trim() : jenisUsaha;

    const payload = {
      action: "submitOrderTenant",
      kode_kavling: kodeKavling,
      tipe_pembayaran: tipePembayaran,
      nama_pemesan: namaPemesan.trim(),
      nama_brand: namaBrand.trim(),
      jenis_usaha: finalKategori,
      nomor_telepon_wa: nomorWa.trim(),
      alamat_email: alamatEmail.trim(),
      qty_addon: qtyAddon,
      nominal_tagihan: nominalTagihanSekarang,
      metode_pembayaran: `${metodePembayaran} (${paymentDestination.accountNumber} a.n. TOMY ADITYA KUSUMA)`,
      bukti_base64: receiptData.base64,
      bukti_filename: receiptData.filename,
      bukti_mimetype: receiptData.mimetype,
      status_5_checklist: "DISETUJUI (5/5)"
    };

    try {
      const res = await fetch(baseUrl, {
        method: "POST",
        redirect: "follow",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload)
      });

      const json = await res.json();

      if (json.status === "SUCCESS") {
        setSubmitResult({
          kodeUnik: json.kode_unik || `JJF26-${kodeKavling}`,
          invoiceUrl: json.invoice_url || "",
          buktiUrl: json.bukti_url || "",
          waStatus: json.wa_status || "Belum Terkonfirmasi Server",
          emailStatus: json.email_status || "Belum Terkonfirmasi Server"
        });
        await refreshData();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        alert(`Gagal memproses pendaftaran: ${json.message || "Terjadi kesalahan di server GAS."}`);
      }
    } catch (error) {
      console.error("Error saat mengirim order ke GAS:", error);
      alert("Koneksi ke server Google Apps Script terputus. Periksa jaringan dan coba kembali.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================================
  // TAMPILAN KONFIRMASI SUKSES & FAKTUR OTOMATIS
  // =========================================================
  if (submitResult) {
    return (
      <div>
        <header className="festival-header" style={{ paddingBottom: "74px" }}>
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
                  <FileCheck2 size={12} color="#fde047" />
                  <span>Registrasi Terverifikasi</span>
                </div>
                <div className="venue-meta-title">Faktur &amp; Sinkronisasi Aktif</div>
              </div>
            </div>
          </div>
        </header>

        <main className="content-body">
          <section className="invoice-success-card">
            <div className="success-check-badge">
              <Check size={32} strokeWidth={3} color="#ffffff" />
            </div>

            <div className="font-more-sugar" style={{ fontSize: "26px", marginTop: "10px" }}>
              <span className="grad-jos">Jos</span>
              <span className="grad-jis">Jis</span>
              <span className="grad-fest">Fest </span>
              <span className="grad-2026">2026</span>
            </div>

            <h2 className="success-title">Pendaftaran Kavling Berhasil!</h2>
            <p className="success-sub">
              Data <strong>{namaBrand}</strong> pada <strong>Kavling {kodeKavling}</strong>{" "}
              telah tersimpan di Google Sheets &amp; arsip Google Drive.
            </p>

            <div className="invoice-summary-box">
              <div className="inv-row">
                <span>Nomor Referensi</span>
                <strong>{submitResult.kodeUnik}</strong>
              </div>
              <div className="inv-row">
                <span>Kavling &amp; Skema</span>
                <strong>
                  {kodeKavling} • {tipePembayaran}
                </strong>
              </div>
              <div className="inv-row">
                <span>Metode Tujuan</span>
                <strong>{metodePembayaran}</strong>
              </div>
              <div className="inv-row">
                <span>Nominal Dibayar</span>
                <strong style={{ color: "#db2777" }}>
                  {formatRupiah(nominalTagihanSekarang)}
                </strong>
              </div>
              {sisaPelunasanH7 > 0 && (
                <div className="inv-row">
                  <span>Sisa Pelunasan (Max H-7)</span>
                  <strong>{formatRupiah(sisaPelunasanH7)}</strong>
                </div>
              )}
              <div className="inv-row">
                <span>Status WhatsApp</span>
                <strong style={{ color: submitResult.waStatus.includes("Gagal") ? "#dc2626" : "#059669" }}>
                  {submitResult.waStatus}
                </strong>
              </div>
              <div className="inv-row">
                <span>Status Email</span>
                <strong style={{ color: submitResult.emailStatus.includes("Gagal") ? "#dc2626" : "#059669" }}>
                  {submitResult.emailStatus}
                </strong>
              </div>
            </div>

            <div className="notif-delivery-pills">
              <span className="delivery-pill">📱 WA: {nomorWa}</span>
              <span className="delivery-pill">✉️ {alamatEmail}</span>
            </div>

            {submitResult.invoiceUrl ? (
              <a
                href={submitResult.invoiceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-invoice-pdf"
              >
                <FileText size={18} />
                <span>Unduh / Lihat Faktur PDF Resmi</span>
              </a>
            ) : (
              <div className="invoice-fallback-note">
                Salinan Faktur PDF resmi telah diproses untuk nomor WhatsApp{" "}
                <strong>{nomorWa}</strong> dan email <strong>{alamatEmail}</strong>.
              </div>
            )}

            <button
              type="button"
              className="btn-primary-festival"
              style={{ marginTop: "12px" }}
              onClick={() => setActiveTab("menu4")}
            >
              <QrCode size={18} />
              <span>Lanjut ke Menu 4 (Klaim Tiket &amp; QR)</span>
            </button>
          </section>
        </main>
      </div>
    );
  }

  // =========================================================
  // WIZARD FORMULIR 3 HALAMAN (MENU 3)
  // =========================================================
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
                <span>{userSession ? userSession.name : "Formulir Tenant"}</span>
              </div>
              <div className="venue-meta-title">Order Kavling &amp; Pembayaran</div>
            </div>
          </div>

          <span className="step-counter-badge">Tahap {step}/3</span>
        </div>
      </header>

      <main className="content-body">
        {/* 2. MINI HERO + STEPPER 3 HALAMAN */}
        <section className="hero-promo-card" style={{ marginTop: "-56px", padding: "14px 16px" }}>
          <div className="hero-text-area">
            <div className="hero-tenant-kicker">REGISTRASI OPEN TENANT</div>
            <h1 className="font-more-sugar" style={{ fontSize: "23px", lineHeight: 1.08 }}>
              <span className="grad-jos">Jos</span>
              <span className="grad-jis">Jis</span>
              <span className="grad-fest">Fest </span>
              <span className="grad-2026">2026</span>
            </h1>

            <div className="wizard-stepper-bar">
              <div className={`wizard-step-pill ${step >= 1 ? "active" : ""}`}>
                1. Identitas
              </div>
              <div className={`wizard-step-pill ${step >= 2 ? "active" : ""}`}>
                2. Tagihan
              </div>
              <div className={`wizard-step-pill ${step >= 3 ? "active" : ""}`}>
                3. Rules Tenant
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            HALAMAN 1: IDENTITAS USAHA & PEMILIHAN KAVLING
            ===================================================== */}
        {step === 1 && (
          <form onSubmit={handleNextToStep2} className="order-card-box">
            <h2 className="order-section-title">Halaman 1: Identitas Usaha &amp; Kavling</h2>
            <p className="order-section-sub">
              Nomor kavling tersinkronisasi langsung dengan pilihan Anda pada denah Menu 2.
            </p>

            <div className="form-group-block">
              <label className="form-field-label">
                Nomor Kavling Pilihan (A1 – A30) <span className="req-star">*</span>
              </label>
              <select
                className="pill-select-input"
                value={kodeKavling}
                onChange={handleSelectKavlingChange}
                required
              >
                <option value="">-- Pilih Nomor Kavling Tersedia --</option>
                {boothList.map((booth) => (
                  <option key={booth.code} value={booth.code} disabled={booth.isLocked}>
                    {booth.code} — {booth.isLocked ? `Terkunci (${booth.status})` : "Tersedia (Rp 1.000.000)"}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group-block">
              <label className="form-field-label">
                Skema Pembayaran Sewa <span className="req-star">*</span>
              </label>
              <div className="payment-type-grid">
                <label
                  className={`payment-radio-card ${tipePembayaran === "Lunas" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="payment_type"
                    value="Lunas"
                    checked={tipePembayaran === "Lunas"}
                    onChange={() => setTipePembayaran("Lunas")}
                  />
                  <span className="radio-card-title">Lunas 100%</span>
                  <span className="radio-card-price">Rp 1.000.000</span>
                  <span className="radio-card-note">QR Tiket Langsung Aktif</span>
                </label>

                <label
                  className={`payment-radio-card ${tipePembayaran === "DP 50%" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="payment_type"
                    value="DP 50%"
                    checked={tipePembayaran === "DP 50%"}
                    onChange={() => setTipePembayaran("DP 50%")}
                  />
                  <span className="radio-card-title">Uang Muka (DP 50%)</span>
                  <span className="radio-card-price">Rp 500.000</span>
                  <span className="radio-card-note">Pelunasan Maks. H-7</span>
                </label>
              </div>
            </div>

            <div className="form-group-block">
              <label className="form-field-label">
                Nama Lengkap Penanggung Jawab (PIC) <span className="req-star">*</span>
              </label>
              <div className="pill-input-wrap">
                <User size={17} color="#9333ea" />
                <input
                  type="text"
                  placeholder="Contoh: Rifky Cahyo"
                  value={namaPemesan}
                  onChange={(e) => setNamaPemesan(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group-block">
              <label className="form-field-label">
                Nama Brand / Merek Dagang Tenant <span className="req-star">*</span>
              </label>
              <div className="pill-input-wrap">
                <Store size={17} color="#ec4899" />
                <input
                  type="text"
                  placeholder="Contoh: Dimsum Gemoy Ponorogo"
                  value={namaBrand}
                  onChange={(e) => setNamaBrand(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group-block">
              <label className="form-field-label">
                Kategori Usaha (Maks. 4 Stan Sejenis) <span className="req-star">*</span>
              </label>
              <div className="category-chip-grid">
                {KATEGORI_OPTIONS.map((kat) => (
                  <button
                    key={kat}
                    type="button"
                    className={`cat-select-chip ${jenisUsaha === kat ? "active" : ""}`}
                    onClick={() => setJenisUsaha(kat)}
                  >
                    <Tag size={12} />
                    <span>{kat}</span>
                  </button>
                ))}
              </div>

              {jenisUsaha === "Lainnya" && (
                <div className="pill-input-wrap" style={{ marginTop: "8px" }}>
                  <input
                    type="text"
                    placeholder="Tuliskan jenis produk/usaha Anda..."
                    value={jenisUsahaLainnya}
                    onChange={(e) => setJenisUsahaLainnya(e.target.value)}
                    required
                  />
                </div>
              )}
            </div>

            <div className="form-group-block">
              <label className="form-field-label">
                Nomor WhatsApp Aktif (Untuk Faktur PDF) <span className="req-star">*</span>
              </label>
              <div className="pill-input-wrap">
                <Phone size={17} color="#059669" />
                <input
                  type="tel"
                  placeholder="Contoh: 089679262167"
                  value={nomorWa}
                  onChange={(e) => setNomorWa(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group-block">
              <label className="form-field-label">
                Alamat Email Aktif <span className="req-star">*</span>
              </label>
              <div className="pill-input-wrap">
                <Mail size={17} color="#9333ea" />
                <input
                  type="email"
                  placeholder="Contoh: brandanda@gmail.com"
                  value={alamatEmail}
                  onChange={(e) => setAlamatEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary-festival">
              <span>Lanjut ke Rincian Tagihan</span>
              <ArrowRight size={18} />
            </button>
          </form>
        )}

        {/* =====================================================
            HALAMAN 2: TAGIHAN, TRANSFER BANK BRI / E-WALLET & BUKTI
            ===================================================== */}
        {step === 2 && (
          <div className="order-card-box">
            <h2 className="order-section-title">Halaman 2: Tagihan &amp; Bukti Transfer</h2>
            <p className="order-section-sub">
              Pilih metode transfer Bank BRI atau E-Wallet (DANA / GoPay), lalu unggah bukti bayar.
            </p>

            {/* Opsional Tambahan Tiket Kru */}
            <div className="addon-counter-box">
              <div>
                <div style={{ fontSize: "12.5px", fontWeight: 800, color: "#1e1035" }}>
                  Tiket Kru Tambahan (Add-on)
                </div>
                <div style={{ fontSize: "11px", color: "#6b5b84" }}>
                  Gratis 2 tiket • Tambahan Rp 100.000/tiket (Max 8)
                </div>
              </div>

              <div className="addon-stepper-ctrl">
                <button
                  type="button"
                  onClick={() => setQtyAddon((q) => Math.max(0, q - 1))}
                >
                  -
                </button>
                <span>{qtyAddon}</span>
                <button
                  type="button"
                  onClick={() => setQtyAddon((q) => Math.min(8, q + 1))}
                >
                  +
                </button>
              </div>
            </div>

            {/* Rincian Tagihan */}
            <div className="billing-summary-card">
              <div className="bill-line">
                <span>Sewa Kavling {kodeKavling} ({tipePembayaran})</span>
                <span>{formatRupiah(biayaSewaDasar)}</span>
              </div>
              {qtyAddon > 0 && (
                <div className="bill-line">
                  <span>Add-on {qtyAddon} Tiket Kru (@ Rp 100rb)</span>
                  <span>{formatRupiah(biayaAddon)}</span>
                </div>
              )}
              <div className="bill-total-row">
                <span>Total Transfer Sekarang</span>
                <strong>{formatRupiah(nominalTagihanSekarang)}</strong>
              </div>
              {sisaPelunasanH7 > 0 && (
                <div className="bill-dp-note">
                  Sisa pelunasan sebesar <strong>{formatRupiah(sisaPelunasanH7)}</strong>{" "}
                  wajib dilunasi maksimal H-7 acara.
                </div>
              )}
            </div>

            {/* Pilihan 1: Transfer Bank BRI Saja */}
            <div className="form-group-block" style={{ marginTop: "14px" }}>
              <label className="form-field-label">
                <CreditCard size={14} style={{ verticalAlign: "middle", marginRight: 5 }} />
                Transfer Bank Resmi
              </label>
              <div>
                {BANK_OPTIONS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    style={{ width: "100%" }}
                    className={`channel-pill-btn ${metodePembayaran === ch.id ? "active" : ""}`}
                    onClick={() => setMetodePembayaran(ch.id)}
                  >
                    <span className="ch-tag">{ch.tag}</span>
                    <span>{ch.label} — Rek. 649901038243536</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Pilihan 2: E-Wallet DANA & GoPay Saja (Tanpa QR Merchant) */}
            <div className="form-group-block">
              <label className="form-field-label">
                <Wallet size={14} style={{ verticalAlign: "middle", marginRight: 5 }} />
                Dompet Digital (E-Wallet)
              </label>
              <div className="channel-grid-2col">
                {EWALLET_OPTIONS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    className={`channel-pill-btn ${metodePembayaran === ch.id ? "active" : ""}`}
                    onClick={() => setMetodePembayaran(ch.id)}
                  >
                    <span className="ch-tag">{ch.tag}</span>
                    <span>{ch.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Kotak Rekening / Nomor Tujuan Dinamis (TOMY ADITYA KUSUMA) */}
            <div className="panitia-account-box">
              <div>
                <div style={{ fontSize: "10.5px", fontWeight: 700, color: "#fce7f3" }}>
                  {paymentDestination.headerLabel}
                </div>
                <div style={{ fontSize: "19px", fontWeight: 900, letterSpacing: "0.7px", marginTop: 2 }}>
                  {paymentDestination.accountNumber}
                </div>
                <div style={{ fontSize: "11.5px", color: "#fde047", fontWeight: 700, marginTop: 1 }}>
                  {paymentDestination.accountHolder}
                </div>
              </div>

              <button
                type="button"
                className="copy-rek-btn"
                onClick={handleCopyRekening}
              >
                {copiedRek ? <Check size={15} /> : <Copy size={15} />}
                <span>{copiedRek ? "Tersalin" : "Salin"}</span>
              </button>
            </div>

            {/* Unggah Bukti Bayar */}
            <div className="form-group-block" style={{ marginTop: "14px" }}>
              <label className="form-field-label">
                Unggah Foto / Screenshot Bukti Bayar <span className="req-star">*</span>
              </label>

              <label className="receipt-upload-zone">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  style={{ display: "none" }}
                />
                {receiptData ? (
                  <div className="receipt-preview-wrap">
                    <img src={receiptData.previewUrl} alt="Pratinjau Bukti Bayar" />
                    <span className="receipt-change-badge">
                      ✓ {receiptData.filename} (Ketuk untuk ganti)
                    </span>
                  </div>
                ) : (
                  <div className="receipt-empty-placeholder">
                    <UploadCloud size={30} color="#ec4899" />
                    <span style={{ fontWeight: 800, fontSize: "13px", color: "#1e1035" }}>
                      Pilih Foto Struk / Bukti Transfer
                    </span>
                    <span style={{ fontSize: "11px", color: "#6b5b84" }}>
                      Format JPG, PNG, atau WEBP (Otomatis dikompresi)
                    </span>
                  </div>
                )}
              </label>
            </div>

            <div className="wizard-nav-buttons">
              <button
                type="button"
                className="btn-secondary-back"
                onClick={() => setStep(1)}
              >
                <ArrowLeft size={17} />
                <span>Kembali</span>
              </button>

              <button
                type="button"
                className="btn-primary-festival"
                style={{ marginTop: 0, flex: 1.5 }}
                onClick={handleNextToStep3}
              >
                <span>Lanjut Rules Tenant</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* =====================================================
            HALAMAN 3: RULES TENANT (5 CHECKBOX WAJIB)
            ===================================================== */}
        {step === 3 && (
          <div className="order-card-box">
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <ShieldCheck size={22} color="#db2777" />
              <h2 className="order-section-title" style={{ marginBottom: 0 }}>
                Halaman 3: Rules Tenant
              </h2>
            </div>
            <p className="order-section-sub" style={{ marginTop: "6px" }}>
              Centang seluruh <strong>5 aturan wajib</strong> di bawah ini untuk mengaktifkan
              tombol pengiriman dan penerbitan Faktur PDF otomatis.
            </p>

            <div className="pakta-checklist-stack">
              {RULES_TENANT_ITEMS.map((teks, index) => (
                <label
                  key={index}
                  className={`pakta-item-box ${rulesChecks[index] ? "checked" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={rulesChecks[index]}
                    onChange={() => handleToggleRule(index)}
                  />
                  <span>
                    <strong>Poin {index + 1}:</strong> {teks}
                  </span>
                </label>
              ))}
            </div>

            {!allRulesChecked && (
              <div className="pakta-warning-hint">
                <AlertCircle size={15} />
                <span>
                  Tercentang {rulesChecks.filter(Boolean).length} dari 5 aturan wajib.
                </span>
              </div>
            )}

            <div className="wizard-nav-buttons">
              <button
                type="button"
                className="btn-secondary-back"
                disabled={isSubmitting}
                onClick={() => setStep(2)}
              >
                <ArrowLeft size={17} />
                <span>Kembali</span>
              </button>

              <button
                type="button"
                className="btn-primary-festival"
                style={{ marginTop: 0, flex: 1.7 }}
                disabled={!allRulesChecked || isSubmitting}
                onClick={handleSubmitOrder}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="spin-icon" />
                    <span>Memproses Faktur PDF...</span>
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    <span>Kirim &amp; Terbitkan Faktur</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}