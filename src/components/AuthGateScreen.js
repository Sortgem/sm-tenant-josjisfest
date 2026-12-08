/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff, Sparkles, Check } from "lucide-react";
import { useTenant } from "@/context/TenantContext";

export default function AuthGateScreen() {
  const { loginUser, assetMap, assetsReady } = useTenant();
  const [showMotionIntro, setShowMotionIntro] = useState(true);
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [oauthModal, setOauthModal] = useState(null);
  const [oauthEmail, setOauthEmail] = useState("");
  const [oauthName, setOauthName] = useState("");

  // Timeline ATM Motion Graphic (Total 4.4 detik sesuai video referensi):
  // 0.0s - 0.6s : Logo PNG muncul dari titik tengah layar
  // 0.7s - 1.9s : Gerakan flip vertikal & pantulan elastis di tengah
  // 2.0s - 2.7s : 3 aksen kotak membulat muncul berurutan di bawah logo
  // 2.8s - 3.7s : Logo bergeser mulus ke kiri + teks "JosJis" tersingkap di kanan
  // 3.7s - 4.4s : Tahan lockup sejajar -> masuk ke halaman Login
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowMotionIntro(false);
    }, 4400);
    return () => clearTimeout(timer);
  }, []);

  const logoSrc = assetMap["logo-josjisfest"];
  const stageSrc = assetMap["stage-josjisfest"];

  const handleFormLogin = (e) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      alert("Masukkan alamat Email atau nomor WhatsApp Anda terlebih dahulu.");
      return;
    }
    const displayName = emailInput.includes("@")
      ? emailInput.split("@")[0]
      : `Tenant ${emailInput}`;
    loginUser({
      name: displayName,
      email: emailInput.trim(),
      provider: "Akun Tenant"
    });
  };

  const openProviderLogin = (providerName) => {
    setOauthModal(providerName);
    setOauthEmail(
      providerName === "Google"
        ? "tenant.josjisfest@gmail.com"
        : "tenant.josjisfest@icloud.com"
    );
    setOauthName("Mitra UMKM JosJisFest");
  };

  const confirmProviderLogin = (e) => {
    e.preventDefault();
    if (!oauthEmail.trim()) return;
    loginUser({
      name: oauthName.trim() || oauthEmail.split("@")[0],
      email: oauthEmail.trim(),
      provider: oauthModal
    });
    setOauthModal(null);
  };

  // FASE 1: MOTION GRAPHIC INTRO LOGO (ATM VIDEO REFERENSI)
  if (showMotionIntro) {
    return (
      <div
        className="atm-intro-stage"
        onClick={() => setShowMotionIntro(false)}
        title="Ketuk untuk melewati intro"
      >
        <div className="atm-ambient-glow" />

        {/* Wadah Lockup Tengah: Otomatis bergeser seimbang saat teks "JosJis" muncul */}
        <div className="atm-lockup-row">
          {/* Kolom Kiri: Logo PNG + 3 Aksen Persegi Membulat di Bawahnya */}
          <div className="atm-logo-stack">
            <div className="atm-logo-motion-box">
              {assetsReady && logoSrc ? (
                <img
                  src={logoSrc}
                  alt="Logo JosJisFest"
                  className="atm-logo-png"
                />
              ) : (
                <div className="atm-logo-fallback font-more-sugar">JJ</div>
              )}
            </div>

            {/* 3 Aksen Kotak Membulat Cascade (Adopsi titik bawah ikon referensi) */}
            <div className="atm-accents-cluster">
              <span className="atm-dot dot-1" />
              <span className="atm-dot dot-2" />
              <span className="atm-dot dot-3" />
            </div>
          </div>

          {/* Kolom Kanan: Teks "JosJis" Tersingkap Mulus dari Kiri ke Kanan */}
          <div className="atm-text-reveal-box">
            <h1 className="font-more-sugar atm-brand-word">
              <span className="atm-word-jos">Jos</span>
              <span className="atm-word-jis">Jis</span>
            </h1>
            <span className="atm-brand-sub">JITU FAST ENTERTAIN</span>
          </div>
        </div>

        <span className="atm-skip-label">Ketuk layar untuk lewati</span>
      </div>
    );
  }

  // FASE 2: HALAMAN LOGIN "WELCOME BACK"
  return (
    <div className="auth-screen">
      <div className="auth-curved-banner">
        {assetsReady && stageSrc && (
          <img src={stageSrc} alt="Panggung" className="auth-banner-stage" />
        )}
        <div className="auth-banner-overlay" />

        <div className="auth-banner-inner">
          <div className="auth-banner-text">
            <div className="font-more-sugar auth-logo-wordmark">
              <span className="grad-jos">Jos</span>
              <span className="grad-jis">Jis</span>
              <span className="grad-fest">Fest </span>
              <span className="grad-2026">2026</span>
            </div>
            <p className="auth-tagline">
              Portal Reservasi Kavling &amp; E-Ticket Kru Tenant JosJisFest.
            </p>
            <span className="auth-promoter-chip">JITU FAST ENTERTAIN</span>
          </div>

          <div className="auth-png-logo-wrap">
            {assetsReady && logoSrc ? (
              <img src={logoSrc} alt="Logo JosJisFest PNG" />
            ) : (
              <Sparkles size={38} color="#facc15" />
            )}
          </div>
        </div>
      </div>

      <div className="auth-form-container">
        <h1 className="auth-heading">Welcome Back</h1>
        <p className="auth-subheading">
          Masuk untuk mengakses regulasi &amp; pemesanan kavling tenant.
        </p>

        <form onSubmit={handleFormLogin} className="auth-form">
          <div className="auth-input-pill">
            <Mail size={18} color="#9333ea" />
            <input
              type="text"
              placeholder="Email atau nomor WhatsApp"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
            />
          </div>

          <div className="auth-input-pill">
            <Lock size={18} color="#9333ea" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Kata Sandi"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
            />
            <button
              type="button"
              className="auth-eye-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <div className="auth-options-row">
            <label className="auth-keep-label">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
              />
              <span>Keep me signed in</span>
            </label>
            <button
              type="button"
              className="auth-forgot-link"
              onClick={() =>
                alert("Gunakan tombol masuk cepat Google atau Apple iCloud di bawah ini.")
              }
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" className="auth-submit-pill">
            Log In
          </button>
        </form>

        <div className="auth-divider">
          <span>Or continue with</span>
        </div>

        <div className="auth-social-grid">
          <button
            type="button"
            className="auth-social-btn"
            onClick={() => openProviderLogin("Google")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 8.9 0 11.1 0 13.5s.6 4.6 1.6 6.5l3.7-2.8z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21 7.4 24 12 24z"
              />
            </svg>
            <span>Google</span>
          </button>

          <button
            type="button"
            className="auth-social-btn"
            onClick={() => openProviderLogin("Apple iCloud")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#1e1035">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
            <span>Apple iCloud</span>
          </button>
        </div>

        <p className="auth-footer-note">
          Belum punya akun tenant?{" "}
          <button
            type="button"
            className="auth-signup-link"
            onClick={() => openProviderLogin("Google")}
          >
            Daftar via Google
          </button>
        </p>
      </div>

      {oauthModal && (
        <div className="oauth-modal-backdrop">
          <div className="oauth-modal-card">
            <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#1e1035" }}>
              Masuk dengan {oauthModal}
            </h3>
            <p style={{ fontSize: "12px", color: "#6b5b84", marginTop: "4px" }}>
              Konfirmasi identitas akun {oauthModal} Anda untuk sinkronisasi faktur &amp; tiket tenant:
            </p>

            <form
              onSubmit={confirmProviderLogin}
              style={{ marginTop: "14px", display: "flex", flexDirection: "column", gap: "10px" }}
            >
              <input
                type="text"
                className="oauth-modal-input"
                placeholder="Nama Pemilik / Brand"
                value={oauthName}
                onChange={(e) => setOauthName(e.target.value)}
                required
              />
              <input
                type="email"
                className="oauth-modal-input"
                placeholder={oauthModal === "Google" ? "nama@gmail.com" : "nama@icloud.com"}
                value={oauthEmail}
                onChange={(e) => setOauthEmail(e.target.value)}
                required
              />
              <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                <button
                  type="button"
                  className="oauth-cancel-btn"
                  onClick={() => setOauthModal(null)}
                >
                  Batal
                </button>
                <button type="submit" className="oauth-confirm-btn">
                  <Check size={16} />
                  <span>Lanjutkan Masuk</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}