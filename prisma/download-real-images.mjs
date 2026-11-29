import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "public", "images", "products");
fs.mkdirSync(dir, { recursive: true });

const targets = [
  { file: "collagen.jpg", query: "Collagen cream jar" },
  { file: "probiotics.jpg", query: "Probiotic yogurt capsules" },
  { file: "herbal-tea.jpg", query: "Chamomile tea" },
  { file: "protein.jpg", query: "Protein powder" },
  { file: "glucosamine.jpg", query: "Tablets pills bottle" },
  { file: "vitamin-d3.jpg", query: "Dropper bottle oil" },
  { file: "elderberry.jpg", query: "Sambucus elderberry" },
  { file: "cordyceps.jpg", query: "Ganoderma lucidum" },
  { file: "glutathione.jpg", query: "White capsules pills" },
  { file: "primrose.jpg", query: "Oenothera biennis" },
  { file: "biotin.jpg", query: "Vitamin pills" },
  { file: "nebulizer.jpg", query: "Nebulizer" },
  { file: "enzymes.jpg", query: "Capsules medicine" },
  { file: "psyllium.jpg", query: "Psyllium husk" },
  { file: "milk-thistle.jpg", query: "Silybum marianum" },
  { file: "electrolyte.jpg", query: "Effervescent tablet" },
  { file: "curcumin.jpg", query: "Turmeric powder" },
];

const headers = { "User-Agent": "VitaCareHealthShop/1.0 (contact@vitacare.vn)" };

async function searchAndDownload(target) {
  const dest = path.join(dir, target.file);
  if (fs.existsSync(dest)) return true;

  const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    target.query
  )}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|mime&iiurlwidth=640&format=json`;

  try {
    const res = await fetch(apiUrl, { headers });
    if (!res.ok) return false;
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {});
    for (const p of pages) {
      const info = p?.imageinfo?.[0];
      if (!info) continue;
      if (
        info.mime !== "image/jpeg" &&
        info.mime !== "image/png" &&
        info.mime !== "image/webp"
      ) {
        continue;
      }
      const imgUrl = info.thumburl || info.url;
      if (!imgUrl) continue;
      const imgRes = await fetch(imgUrl, { headers });
      if (!imgRes.ok) continue;
      const buf = Buffer.from(await imgRes.arrayBuffer());
      if (buf.length < 3000) continue;
      fs.writeFileSync(dest, buf);
      console.log(`OK: ${target.file} (${buf.length} bytes)`);
      return true;
    }
  } catch (err) {
    console.error(`ERR ${target.file}:`, err.message);
  }
  return false;
}

async function main() {
  let ok = 0;
  for (const t of targets) {
    const success = await searchAndDownload(t);
    if (success) ok++;
    else console.log(`SKIP: ${t.file}`);
  }
  console.log(`Downloaded ${ok}/${targets.length} remaining images.`);
}

main();
