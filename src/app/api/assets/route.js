import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const ALLOWED_EXT = [".png", ".jpg", ".jpeg", ".webp"];

const ASSET_RULES = [
  { key: "logo-josjisfest", matches: ["logo-josjisfest", "logo"] },
  { key: "stage-josjisfest", matches: ["stage-josjisfest", "stage", "panggung", "teant 2", "teant2"] },
  { key: "ketentuan-venue", matches: ["ketentuan-venue", "tenda", "tenant 1", "tenant1", "venue"] },
  { key: "ketentuan-kategori", matches: ["ketentuan-kategori", "kategori", "kampung"] },
  { key: "ketentuan-listrik", matches: ["ketentuan-listrik", "listrik", "20kw", "genset"] },
  { key: "ketentuan-pelunasan", matches: ["ketentuan-pelunasan", "pelunasan", "transaksi", "jual beli"] },
  { key: "ketentuan-loading", matches: ["ketentuan-loading", "loading", "produksi"] },
  { key: "fasilitas-tenda", matches: ["fasilitas-tenda", "sarnafil", "kerucut"] },
  { key: "fasilitas-meja", matches: ["fasilitas-meja", "meja"] },
  { key: "fasilitas-kursi", matches: ["fasilitas-kursi", "kursi"] },
  { key: "fasilitas-lampu", matches: ["fasilitas-lampu", "lampu", "led"] },
  { key: "fasilitas-listrik", matches: ["fasilitas-listrik", "terminal", "colokan"] },
  { key: "fasilitas-fascia", matches: ["fasilitas-fascia", "fascia", "banner"] },
  { key: "fasilitas-tiket", matches: ["fasilitas-tiket", "gelang", "pass"] }
];

export async function GET() {
  const rootDir = process.cwd();
  const scanDirs = [
    { dir: path.join(rootDir, "public", "images"), prefix: "/images/" },
    { dir: path.join(rootDir, "public", "image"), prefix: "/image/" },
    { dir: path.join(rootDir, "public"), prefix: "/" }
  ];

  const ignoredNames = ["file", "globe", "next", "vercel", "window"];
  const candidates = [];

  for (const target of scanDirs) {
    if (!fs.existsSync(target.dir)) continue;
    for (const file of fs.readdirSync(target.dir)) {
      const fullPath = path.join(target.dir, file);
      if (!fs.statSync(fullPath).isFile()) continue;

      const ext = path.extname(file).toLowerCase();
      const baseName = path.parse(file).name.toLowerCase();
      if (ALLOWED_EXT.includes(ext) && !ignoredNames.includes(baseName)) {
        candidates.push({
          name: baseName,
          ext,
          url: `${target.prefix}${encodeURIComponent(file)}`
        });
      }
    }
  }

  const detected = {};
  for (const rule of ASSET_RULES) {
    const sorted = [...candidates].sort((a, b) =>
      a.ext === ".png" ? -1 : b.ext === ".png" ? 1 : 0
    );
    const found = sorted.find((c) => rule.matches.some((kw) => c.name.includes(kw)));
    if (found) {
      detected[rule.key] = found.url;
    }
  }

  return NextResponse.json({ status: "SUCCESS", assets: detected });
}
