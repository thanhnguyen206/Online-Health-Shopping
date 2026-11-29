import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "public", "images", "products");
fs.mkdirSync(dir, { recursive: true });

const items = [
  { file: "vitamin-c.svg", bg1: "#ECFDF5", bg2: "#D1FAE5", accent: "#059669", label: "VITAMIN C", sub: "1000mg", shape: "bottle" },
  { file: "omega-3.svg", bg1: "#EFF6FF", bg2: "#DBEAFE", accent: "#2563EB", label: "OMEGA-3", sub: "1200mg", shape: "bottle" },
  { file: "collagen.svg", bg1: "#FDF2F8", bg2: "#FCE7F3", accent: "#DB2777", label: "COLLAGEN", sub: "Marine", shape: "jar" },
  { file: "probiotics.svg", bg1: "#F0FDF4", bg2: "#DCFCE7", accent: "#16A34A", label: "PROBIOTIC", sub: "50B CFU", shape: "bottle" },
  { file: "bp-monitor.svg", bg1: "#F8FAFC", bg2: "#E2E8F0", accent: "#0F766E", label: "BP PRO", sub: "Monitor", shape: "device" },
  { file: "thermometer.svg", bg1: "#ECFEFF", bg2: "#CFFAFE", accent: "#0891B2", label: "THERMO", sub: "Infrared", shape: "device" },
  { file: "multivitamin.svg", bg1: "#FFFBEB", bg2: "#FEF3C7", accent: "#D97706", label: "MULTI", sub: "24 Daily", shape: "bottle" },
  { file: "magnesium.svg", bg1: "#F5F3FF", bg2: "#EDE9FE", accent: "#7C3AED", label: "MAGNESIUM", sub: "400mg", shape: "bottle" },
  { file: "herbal-tea.svg", bg1: "#F7FEE7", bg2: "#ECFCCB", accent: "#65A30D", label: "HERBAL", sub: "Organic", shape: "box" },
  { file: "protein.svg", bg1: "#FFF7ED", bg2: "#FFEDD5", accent: "#EA580C", label: "WHEY", sub: "27g Pro", shape: "jar" },
  { file: "zinc.svg", bg1: "#F0FDFA", bg2: "#CCFBF1", accent: "#0D9488", label: "ZINC", sub: "50mg", shape: "bottle" },
  { file: "glucosamine.svg", bg1: "#FEF2F2", bg2: "#FEE2E2", accent: "#DC2626", label: "JOINT", sub: "MSM", shape: "bottle" },
  { file: "default.svg", bg1: "#ECFDF5", bg2: "#D1FAE5", accent: "#059669", label: "VITACARE", sub: "Health", shape: "bottle" },
];

for (const item of items) {
  let center = "";
  if (item.shape === "bottle") {
    center = `<rect x="145" y="78" width="110" height="26" rx="6" fill="#1E293B"/>
      <rect x="155" y="104" width="90" height="14" rx="3" fill="#CBD5E1"/>
      <rect x="130" y="118" width="140" height="196" rx="22" fill="#FFFFFF" stroke="${item.accent}" stroke-width="4"/>
      <rect x="138" y="158" width="124" height="112" rx="10" fill="${item.bg1}"/>
      <circle cx="200" cy="192" r="18" fill="${item.accent}" opacity="0.15"/>
      <path d="M200 182v20M190 192h20" stroke="${item.accent}" stroke-width="4" stroke-linecap="round"/>
      <text x="200" y="234" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="17" fill="#0F172A">${item.label}</text>
      <text x="200" y="254" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="${item.accent}">${item.sub}</text>`;
  } else if (item.shape === "jar") {
    center = `<rect x="125" y="96" width="150" height="28" rx="8" fill="#1E293B"/>
      <rect x="115" y="124" width="170" height="186" rx="24" fill="#FFFFFF" stroke="${item.accent}" stroke-width="4"/>
      <rect x="125" y="154" width="150" height="124" rx="12" fill="${item.bg1}"/>
      <circle cx="200" cy="190" r="18" fill="${item.accent}" opacity="0.15"/>
      <path d="M200 180v20M190 190h20" stroke="${item.accent}" stroke-width="4" stroke-linecap="round"/>
      <text x="200" y="232" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="18" fill="#0F172A">${item.label}</text>
      <text x="200" y="254" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="${item.accent}">${item.sub}</text>`;
  } else if (item.shape === "device") {
    center = `<rect x="110" y="92" width="180" height="220" rx="26" fill="#FFFFFF" stroke="${item.accent}" stroke-width="4"/>
      <rect x="130" y="118" width="140" height="92" rx="12" fill="#0F172A"/>
      <text x="200" y="162" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="24" fill="#34D399">120/80</text>
      <text x="200" y="188" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" fill="#94A3B8">${item.label} • ${item.sub}</text>
      <circle cx="200" cy="258" r="24" fill="${item.accent}"/>
      <path d="M193 258h14M200 251v14" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>`;
  } else {
    center = `<rect x="115" y="100" width="170" height="210" rx="16" fill="#FFFFFF" stroke="${item.accent}" stroke-width="4"/>
      <rect x="128" y="118" width="144" height="174" rx="10" fill="${item.bg1}"/>
      <circle cx="200" cy="175" r="24" fill="${item.accent}" opacity="0.15"/>
      <path d="M188 182c8-16 24-18 24-18s-2 16-18 24c-4 2-8-2-6-6z" fill="${item.accent}"/>
      <text x="200" y="230" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="18" fill="#0F172A">${item.label}</text>
      <text x="200" y="252" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="${item.accent}">${item.sub}</text>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${item.bg1}"/><stop offset="100%" stop-color="${item.bg2}"/></linearGradient></defs>
  <rect width="400" height="400" rx="28" fill="url(#g)"/>
  <circle cx="330" cy="70" r="48" fill="#FFFFFF" opacity="0.5"/>
  <circle cx="70" cy="330" r="36" fill="#FFFFFF" opacity="0.4"/>
  ${center}
</svg>`;
  fs.writeFileSync(path.join(dir, item.file), svg);
}
console.log(`Generated ${items.length} SVG product images.`);
