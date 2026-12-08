"use client";
import React from "react";
import { Home, Map, ClipboardEdit, QrCode } from "lucide-react";
import { TenantProvider, useTenant } from "@/context/TenantContext";
import AuthGateScreen from "@/components/AuthGateScreen";
import Menu1Beranda from "@/components/Menu1Beranda";
import Menu2Layout from "@/components/Menu2Layout";
import Menu3Order from "@/components/Menu3Order";
import Menu4Ticketing from "@/components/Menu4Ticketing";

function MainAppContent() {
  const { userSession, activeTab, setActiveTab, isRegulasiAgreed } = useTenant();

  if (!userSession) {
    return (
      <div className="app-shell auth-mode">
        <AuthGateScreen />
      </div>
    );
  }

  const handleNavClick = (tabName) => {
    if ((tabName === "menu2" || tabName === "menu3") && !isRegulasiAgreed) {
      alert("Harap baca dan centang persetujuan regulasi di Menu Beranda terlebih dahulu.");
      setActiveTab("menu1");
      return;
    }
    setActiveTab(tabName);
  };

  return (
    <div className="app-shell">
      {activeTab === "menu1" && <Menu1Beranda />}
      {activeTab === "menu2" && <Menu2Layout />}
      {activeTab === "menu3" && <Menu3Order />}
      {activeTab === "menu4" && <Menu4Ticketing />}

      <nav className="bottom-nav">
        <button
          type="button"
          className={`nav-item ${activeTab === "menu1" ? "active" : ""}`}
          onClick={() => handleNavClick("menu1")}
        >
          <Home size={20} />
          <span>Beranda</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === "menu2" ? "active" : ""}`}
          onClick={() => handleNavClick("menu2")}
        >
          <span>Layout</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === "menu3" ? "active" : ""}`}
          onClick={() => handleNavClick("menu3")}
        >
          <ClipboardEdit size={20} />
          <span>Order</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeTab === "menu4" ? "active" : ""}`}
          onClick={() => handleNavClick("menu4")}
        >
          <QrCode size={20} />
          <span>Tiket</span>
        </button>
      </nav>
    </div>
  );
}

export default function Page() {
  return (
    <TenantProvider>
      <MainAppContent />
    </TenantProvider>
  );
}