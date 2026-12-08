"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const TenantContext = createContext();

export function TenantProvider({ children }) {
  const [userSession, setUserSession] = useState(null); // { name, email, provider }
  const [activeTab, setActiveTab] = useState("menu1");
  const [kavlingData, setKavlingData] = useState([]);
  const [laranganSponsor, setLaranganSponsor] = useState([
    "Air Mineral Kemasan",
    "Minuman Isotonik (Pocari)",
    "Produk Es Krim (Ice Cream)",
    "Produk Rokok & Tembakau",
    "Kanal Pembayaran QRIS Non-Sponsor"
  ]);
  const [assetMap, setAssetMap] = useState({});
  const [assetsReady, setAssetsReady] = useState(false);
  const [selectedKavling, setSelectedKavling] = useState("");
  const [isRegulasiAgreed, setIsRegulasiAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function initAllData() {
      // 1. Pindai aset foto lokal dari /api/assets
      try {
        const assetRes = await fetch("/api/assets");
        const assetJson = await assetRes.json();
        if (isMounted && assetJson.status === "SUCCESS") {
          setAssetMap(assetJson.assets || {});
        }
      } catch (err) {
        console.error("Gagal memindai aset lokal:", err);
      } finally {
        if (isMounted) setAssetsReady(true);
      }

      // 2. Muat data kavling & sponsor dari Google Apps Script
      const baseUrl = process.env.NEXT_PUBLIC_GAS_API_URL;
      if (!baseUrl) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        const res = await fetch(`${baseUrl}?action=getWebData`);
        const json = await res.json();
        if (isMounted && json.status === "SUCCESS") {
          if (json.kavling) setKavlingData(json.kavling);
          if (json.larangan_sponsor && json.larangan_sponsor.length > 0) {
            setLaranganSponsor(json.larangan_sponsor);
          }
        }
      } catch (error) {
        console.error("Gagal memuat data dari GAS:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    initAllData();
    return () => {
      isMounted = false;
    };
  }, []);

  const refreshData = useCallback(async () => {
    setIsLoading(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_GAS_API_URL;
      if (!baseUrl) return;
      const res = await fetch(`${baseUrl}?action=getWebData`);
      const json = await res.json();
      if (json.status === "SUCCESS") {
        if (json.kavling) setKavlingData(json.kavling);
        if (json.larangan_sponsor && json.larangan_sponsor.length > 0) {
          setLaranganSponsor(json.larangan_sponsor);
        }
      }
    } catch (error) {
      console.error("Gagal memuat ulang data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginUser = (userData) => {
    setUserSession(userData);
  };

  const logoutUser = () => {
    setUserSession(null);
    setIsRegulasiAgreed(false);
    setActiveTab("menu1");
  };

  return (
    <TenantContext.Provider
      value={{
        userSession,
        loginUser,
        logoutUser,
        activeTab,
        setActiveTab,
        kavlingData,
        laranganSponsor,
        assetMap,
        assetsReady,
        selectedKavling,
        setSelectedKavling,
        isRegulasiAgreed,
        setIsRegulasiAgreed,
        isLoading,
        refreshData
      }}
    >
      {children}
    </TenantContext.Provider>
  );
}

export const useTenant = () => useContext(TenantContext);