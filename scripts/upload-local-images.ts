/**
 * Uploads any generated images in `bin/RUKA_BARBER_ORIGINAL_30_IMAGE_ASSETS/images/generated/`
 * to Cloudinary under `ruka-barber/<section>/<id>` and updates `scripts/image-manifest.json`.
 *
 * Usage:
 *   node --experimental-strip-types scripts/upload-local-images.ts
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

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

function inferSection(id: string): "hero" | "gallery" | "services" | "textures" | "about" {
  if (id.startsWith("hero-")) return "hero";
  if (id.startsWith("service-")) return "services";
  if (id.startsWith("gallery-")) return "gallery";
  if (id.startsWith("about-")) return "about";
  if (id.startsWith("texture-")) return "textures";
  return "gallery";
}

function inferAspectRatio(id: string): string {
  if (id.startsWith("hero-interior")) return "16:9";
  if (id.startsWith("hero-shears")) return "1:1";
  if (id.startsWith("barber-")) return "4:5";
  if (id.startsWith("gallery-")) return "3:4";
  return "4:3";
}

function collectImageFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectImageFiles(full));
    } else if (/\.(jpe?g|png|webp)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

async function main() {
  loadEnvFile();
  const cloudinaryUrl = process.env.CLOUDINARY_URL;
  if (!cloudinaryUrl) {
    throw new Error("Missing CLOUDINARY_URL in .env");
  }
  const creds = parseCloudinaryUrl(cloudinaryUrl);

  const argDir = process.argv[2];
  const sourceDir = path.resolve(
    process.cwd(),
    argDir || "bin/RUKA_BARBER_30_IMAGE_PREVIEW_PACK"
  );
  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Directory not found: ${sourceDir}`);
  }

  const files = collectImageFiles(sourceDir);

  const manifestPath = path.resolve(process.cwd(), "scripts/image-manifest.json");
  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    : { generatedAt: null, images: {} };

  for (const filePath of files) {
    const file = path.basename(filePath);
    const id = path.basename(filePath, path.extname(filePath));
    const section = inferSection(id);
    const publicId = `ruka-barber/${section}/${id}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const tags = `${section},${id}`;
    const paramsToSign = `overwrite=true&public_id=${publicId}&tags=${tags}&timestamp=${timestamp}${creds.apiSecret}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    const buf = fs.readFileSync(filePath);
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(buf)]), file);
    form.append("api_key", creds.apiKey);
    form.append("timestamp", String(timestamp));
    form.append("public_id", publicId);
    form.append("tags", tags);
    form.append("overwrite", "true");
    form.append("signature", signature);

    console.log(`[upload] ${file} -> ${publicId}...`);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${creds.cloudName}/image/upload`,
      { method: "POST", body: form }
    );
    if (!res.ok) {
      throw new Error(`Upload failed for ${file}: ${res.status} ${await res.text()}`);
    }
    const data = (await res.json()) as {
      public_id: string;
      secure_url: string;
      width: number;
      height: number;
    };

    manifest.images[id] = {
      id,
      section,
      publicId: data.public_id,
      secureUrl: data.secure_url,
      width: data.width,
      height: data.height,
      aspectRatio: inferAspectRatio(id),
    };
    manifest.generatedAt = new Date().toISOString();
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    console.log(`[ok] ${id} -> ${data.secure_url}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
