/**
 * Uploads the curated selection of high-quality images from `bin/`
 * to Cloudinary under `ruka-barber/<section>/<id>` and writes `scripts/image-manifest.json`.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

interface CuratedEntry {
  id: string;
  section: "hero" | "gallery" | "services" | "about";
  file: string;
  aspectRatio: string;
  categoryCode?: string;
}

const CURATED_ASSETS: CuratedEntry[] = [
  // Hero & Location
  { id: "hero-interior-main", section: "hero", file: "Luxurious Tea Lounge Corner.png", aspectRatio: "16:9" },
  { id: "hero-tea-ritual", section: "hero", file: "48c99831-63c5-4078-b536-9b50bb808d77.png", aspectRatio: "4:3" },
  { id: "hero-shears-poster", section: "hero", file: "hero-shears-poster.png", aspectRatio: "1:1" },

  // Service Categories
  { id: "service-haircuts", section: "services", categoryCode: "haircuts", file: "Warm Barbershop Fade in Progress.png", aspectRatio: "4:3" },
  { id: "service-beard", section: "services", categoryCode: "beard", file: "service-beard.png", aspectRatio: "4:3" },
  { id: "service-head-massage", section: "services", categoryCode: "head_massage", file: "Warm Barbershop Scalp Massage.png", aspectRatio: "4:3" },
  { id: "service-hair-wash", section: "services", categoryCode: "hair_wash", file: "28413193-9ef0-4431-8278-db5697ea1216.png", aspectRatio: "4:3" },
  { id: "service-facial-skincare", section: "services", categoryCode: "facial_skincare", file: "05b1a2c3-82c2-4e14-a739-6bcf64b143d3.png", aspectRatio: "4:3" },
  { id: "service-hair-coloring", section: "services", categoryCode: "hair_coloring", file: "gallery-grey-blend.png", aspectRatio: "4:3" },
  { id: "service-treatments", section: "services", categoryCode: "treatments", file: "2dd217fb-5b43-4109-b305-08d02bf5c9e5.png", aspectRatio: "4:3" },
  { id: "service-kids-haircuts", section: "services", categoryCode: "kids_haircuts", file: "gallery-junior-haircut.png", aspectRatio: "4:3" },

  // Barbers (Stand-in portraits)
  { id: "barber-kasun", section: "gallery", file: "barber-kasun.png", aspectRatio: "4:5" },
  { id: "barber-dinuka", section: "gallery", file: "barber-dinuka.png", aspectRatio: "4:5" },
  { id: "barber-nuwan", section: "gallery", file: "Barber’s Golden Hour Portrait.png", aspectRatio: "4:5" },
  { id: "barber-default", section: "gallery", file: "Dapper Barber Portrait with Handlebar Moustache.png", aspectRatio: "4:5" },

  // Gallery
  { id: "gallery-skin-fade", section: "gallery", file: "Groomed Fade in Warm Barbershop Light.png", aspectRatio: "3:4" },
  { id: "gallery-taper-fade", section: "gallery", file: "gallery-taper-fade.png", aspectRatio: "3:4" },
  { id: "gallery-classic-side-part", section: "gallery", file: "gallery-classic-side-part.png", aspectRatio: "3:4" },
  { id: "gallery-textured-crop", section: "gallery", file: "gallery-textured-crop.png", aspectRatio: "3:4" },
  { id: "gallery-straight-razor-shave", section: "gallery", file: "gallery-straight-razor-shave.png", aspectRatio: "3:4" },
  { id: "gallery-grey-blend", section: "gallery", file: "gallery-grey-blend.png", aspectRatio: "3:4" },
  { id: "gallery-junior-haircut", section: "gallery", file: "gallery-junior-haircut.png", aspectRatio: "3:4" },

  // About Craft Details
  { id: "about-hands-shears", section: "about", file: "Barber’s Scissors and Comb in Warm Light.png", aspectRatio: "4:3" },
  { id: "about-razor-detail", section: "about", file: "689b5941-e303-4fe9-adc8-1b13c1d13dc9.png", aspectRatio: "4:3" },
  { id: "about-colombo-sanctuary", section: "about", file: "Luxurious Tea Lounge Corner.png", aspectRatio: "4:3" },
];

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function parseCloudinaryUrl(urlStr: string) {
  const parsed = new URL(urlStr);
  return {
    cloudName: parsed.hostname,
    apiKey: decodeURIComponent(parsed.username),
    apiSecret: decodeURIComponent(parsed.password),
  };
}

async function main() {
  loadEnvFile();
  const cloudinaryUrl = process.env.CLOUDINARY_URL;
  if (!cloudinaryUrl) throw new Error("Missing CLOUDINARY_URL in .env");
  const creds = parseCloudinaryUrl(cloudinaryUrl);

  const binDir = path.resolve(process.cwd(), "bin");
  const manifestPath = path.resolve(process.cwd(), "scripts/image-manifest.json");
  const manifest: { generatedAt: string; images: Record<string, unknown> } = {
    generatedAt: new Date().toISOString(),
    images: {},
  };

  for (const item of CURATED_ASSETS) {
    const filePath = path.join(binDir, item.file);
    if (!fs.existsSync(filePath)) {
      console.warn(`[skip] Missing file: ${item.file}`);
      continue;
    }

    const publicId = `ruka-barber/${item.section}/${item.id}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const tags = `${item.section},${item.id}`;
    const paramsToSign = `overwrite=true&public_id=${publicId}&tags=${tags}&timestamp=${timestamp}${creds.apiSecret}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    const buf = fs.readFileSync(filePath);
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(buf)], { type: "image/png" }), item.file);
    form.append("api_key", creds.apiKey);
    form.append("timestamp", String(timestamp));
    form.append("public_id", publicId);
    form.append("tags", tags);
    form.append("overwrite", "true");
    form.append("signature", signature);

    console.log(`[upload] ${item.id} <- ${item.file}`);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${creds.cloudName}/image/upload`,
      { method: "POST", body: form }
    );
    if (!res.ok) {
      throw new Error(`Upload failed for ${item.id}: ${res.status} ${await res.text()}`);
    }
    const data = (await res.json()) as {
      public_id: string;
      secure_url: string;
      width: number;
      height: number;
    };

    manifest.images[item.id] = {
      id: item.id,
      section: item.section,
      ...(item.categoryCode ? { categoryCode: item.categoryCode } : {}),
      publicId: data.public_id,
      secureUrl: data.secure_url,
      width: data.width,
      height: data.height,
      aspectRatio: item.aspectRatio,
    };
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`Done! ${Object.keys(manifest.images).length} curated images written to manifest.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
