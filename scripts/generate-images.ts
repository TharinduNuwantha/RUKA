/**
 * RUKA BARBER — Editorial Image Generation & Cloudinary Upload Pipeline
 *
 * Usage:
 *   npx tsx scripts/generate-images.ts
 *   npx tsx scripts/generate-images.ts --dry-run
 *   npx tsx scripts/generate-images.ts --only=hero-interior-main
 *
 * Required env vars (in .env or process.env):
 *   GEMINI_API_KEY (or GOOGLE_API_KEY)
 *   CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

interface PromptItem {
  id: string;
  section: "hero" | "gallery" | "services" | "textures" | "about";
  categoryCode?: string;
  publicId: string;
  tags: string[];
  aspectRatio: "16:9" | "4:3" | "3:4" | "1:1";
  subject: string;
}

const STYLE_PREFIX =
  "Photorealistic editorial luxury photography for a modern Sri Lankan men's grooming house in Colombo 07. Warm tungsten key light with subtle amber rim light, deep teak and ebony shadows, burnished brass accents, 85mm prime lens look, shallow depth of field, rich filmic contrast.";

const SRI_LANKAN_PEOPLE_RULE =
  "All people depicted must be authentically Sri Lankan (Sinhalese, Tamil, Muslim, or Burgher South Asian heritage) with natural South Asian features, skin tones, and hair textures, contemporary stylish grooming, realistic hands and anatomy.";

const NEGATIVE_GUARD =
  "No text, no logos, no watermarks, no borders, no frames, no artificial plastic skin, no extra fingers, no distorted hands, no costumes.";

const PROMPT_MANIFEST: PromptItem[] = [
  // HERO & AMBIENT
  {
    id: "hero-interior-main",
    section: "hero",
    publicId: "ruka-barber/hero/colombo-flagship-interior",
    tags: ["hero", "interior", "teak", "brass"],
    aspectRatio: "16:9",
    subject:
      "Moody luxury Colombo barbershop interior at golden hour: handcrafted dark teak wood mirror stations, burnished brass light sconces, leather barber chairs, steamed hot towels rolled in a brass tray, and a steaming Ceylon tea cup on a dark timber counter, no people.",
  },
  {
    id: "hero-barber-at-work",
    section: "hero",
    publicId: "ruka-barber/hero/master-barber-craft",
    tags: ["hero", "barber", "craft"],
    aspectRatio: "16:9",
    subject:
      `${SRI_LANKAN_PEOPLE_RULE} A Sri Lankan master barber in tailored dark linen apron carefully scissor-cutting a Sri Lankan gentleman's hair beside a warm teak-framed mirror, amber rim light illuminating fine hair texture, moody Colombo studio.`,
  },
  {
    id: "hero-tea-ritual",
    section: "hero",
    publicId: "ruka-barber/hero/ceylon-tea-hot-towel",
    tags: ["hero", "hospitality", "tea"],
    aspectRatio: "4:3",
    subject:
      "Close-up editorial still life on a dark teak grooming counter: fine brass-rimmed glass cup of amber Ceylon tea beside rolled warm white cotton towels, sandalwood brush, and brass straight razor, warm sunlight shadows, no people.",
  },

  // HAIRSTYLE GALLERY (12+ Sri Lankan Men & Junior Cut)
  {
    id: "gallery-skin-fade",
    section: "gallery",
    publicId: "ruka-barber/gallery/skin-fade-sri-lanka",
    tags: ["gallery", "haircut", "skin-fade"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Close editorial portrait of a stylish 28-year-old Sri Lankan man with a crisp high skin fade and textured dark wavy top, warm amber rim light against deep teak studio backdrop.`,
  },
  {
    id: "gallery-taper-fade",
    section: "gallery",
    publicId: "ruka-barber/gallery/taper-fade-sri-lanka",
    tags: ["gallery", "haircut", "taper-fade"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Close editorial portrait of a Sri Lankan Tamil gentleman in his early 30s with a clean low taper fade and neat natural volume, warm tungsten studio light, dark walnut background.`,
  },
  {
    id: "gallery-classic-side-part",
    section: "gallery",
    publicId: "ruka-barber/gallery/classic-side-part",
    tags: ["gallery", "haircut", "side-part"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Editorial portrait of a sharp Sri Lankan executive in his 30s with a classic scissor-cut side part and clean temple taper, wearing a dark open-collar linen shirt, warm Colombo lighting.`,
  },
  {
    id: "gallery-textured-crop",
    section: "gallery",
    publicId: "ruka-barber/gallery/textured-crop",
    tags: ["gallery", "haircut", "textured-crop"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Close portrait of a young Sri Lankan man with a modern textured French crop and sharp matte fringe, natural thick dark hair, warm rim light, deep ebony backdrop.`,
  },
  {
    id: "gallery-pompadour",
    section: "gallery",
    publicId: "ruka-barber/gallery/modern-pompadour",
    tags: ["gallery", "haircut", "pompadour"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Editorial portrait of a Sri Lankan Burgher gentleman with a sculpted modern pompadour and tapered sides, refined natural shine, warm golden side lighting.`,
  },
  {
    id: "gallery-scissor-layered",
    section: "gallery",
    publicId: "ruka-barber/gallery/scissor-layered-long",
    tags: ["gallery", "haircut", "scissor-cut"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Editorial portrait of a Sri Lankan creative man with medium-long scissor-layered wavy hair swept back naturally, soft warm studio light, dark teak background.`,
  },
  {
    id: "gallery-beard-shape-up",
    section: "gallery",
    publicId: "ruka-barber/gallery/beard-shape-up",
    tags: ["gallery", "beard", "shape-up"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Close editorial portrait of a Sri Lankan Muslim gentleman with a sharply contoured full beard, crisp cheek line and faded sideburns, warm amber rim light.`,
  },
  {
    id: "gallery-straight-razor-shave",
    section: "gallery",
    publicId: "ruka-barber/gallery/straight-razor-shave",
    tags: ["gallery", "shave", "razor"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Close editorial shot of a Sri Lankan barber's steady hands performing a traditional straight-razor shave on a Sri Lankan man with rich warm lather and hot towel wrap.`,
  },
  {
    id: "gallery-grey-blend",
    section: "gallery",
    publicId: "ruka-barber/gallery/natural-grey-blend",
    tags: ["gallery", "coloring", "grey-blend"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Distinguished 45-year-old Sri Lankan gentleman with subtle salt-and-pepper grey-blended hair and neatly trimmed beard, refined editorial portrait, warm teak backdrop.`,
  },
  {
    id: "gallery-moustache-styling",
    section: "gallery",
    publicId: "ruka-barber/gallery/moustache-styling",
    tags: ["gallery", "beard", "moustache"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Close portrait of a Sri Lankan gentleman with a tailored classic moustache and clean jawline, warm tungsten light, shallow depth of field.`,
  },
  {
    id: "gallery-junior-haircut",
    section: "gallery",
    publicId: "ruka-barber/gallery/junior-haircut-boy",
    tags: ["gallery", "kids", "junior"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Wholesome, tasteful editorial portrait of a smiling 9-year-old Sri Lankan boy with a neat classic schoolboy scissor haircut, sitting comfortably in a dark leather barber chair, warm natural lighting.`,
  },
  {
    id: "gallery-herbal-scalp-massage",
    section: "gallery",
    publicId: "ruka-barber/gallery/herbal-scalp-massage",
    tags: ["gallery", "massage", "herbal-oil"],
    aspectRatio: "3:4",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Relaxing editorial scene of a Sri Lankan barber applying traditional warm herbal coconut and king-coconut scalp oil massage to a calm Sri Lankan male client, warm golden light.`,
  },

  // SERVICE CATEGORY IMAGERY (8 DB Categories)
  {
    id: "service-haircuts",
    section: "services",
    categoryCode: "haircuts",
    publicId: "ruka-barber/services/cat-haircuts",
    tags: ["service", "haircuts"],
    aspectRatio: "16:9",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Master Sri Lankan barber crafting a precision fade with Japanese shears and comb, warm amber rim light over dark teak station.`,
  },
  {
    id: "service-beard",
    section: "services",
    categoryCode: "beard",
    publicId: "ruka-barber/services/cat-beard-shaving",
    tags: ["service", "beard", "shaving"],
    aspectRatio: "16:9",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Precision beard contouring and hot towel ritual for a Sri Lankan man, rich sandalwood lather and brass straight razor.`,
  },
  {
    id: "service-head-massage",
    section: "services",
    categoryCode: "head_massage",
    publicId: "ruka-barber/services/cat-head-massage",
    tags: ["service", "head-massage", "ayurveda"],
    aspectRatio: "16:9",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Traditional Sri Lankan herbal oil head and shoulder massage in a dimly lit teak sanctuary, brass oil vessel nearby.`,
  },
  {
    id: "service-hair-wash",
    section: "services",
    categoryCode: "hair_wash",
    publicId: "ruka-barber/services/cat-hair-wash",
    tags: ["service", "hair-wash"],
    aspectRatio: "16:9",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Luxury invigorating hair wash and scalp cleanse at a dark ceramic backwash basin, warm steam and soft amber lighting.`,
  },
  {
    id: "service-facial-skincare",
    section: "services",
    categoryCode: "facial_skincare",
    publicId: "ruka-barber/services/cat-facial-skincare",
    tags: ["service", "facial", "skincare"],
    aspectRatio: "16:9",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Men's herbal charcoal facial and steamed towel skincare treatment on a Sri Lankan client reclining in a leather chair.`,
  },
  {
    id: "service-hair-coloring",
    section: "services",
    categoryCode: "hair_coloring",
    publicId: "ruka-barber/services/cat-hair-coloring",
    tags: ["service", "coloring"],
    aspectRatio: "16:9",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Subtle natural grey blending hair and beard color consultation in a warm Colombo barbershop mirror.`,
  },
  {
    id: "service-treatments",
    section: "services",
    categoryCode: "treatments",
    publicId: "ruka-barber/services/cat-hair-treatments",
    tags: ["service", "treatments", "keratin"],
    aspectRatio: "16:9",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Deep conditioning keratin and scalp nourishment treatment with warm mist and healthy dark hair shine.`,
  },
  {
    id: "service-kids-haircuts",
    section: "services",
    categoryCode: "kids_haircuts",
    publicId: "ruka-barber/services/cat-kids-haircuts",
    tags: ["service", "kids"],
    aspectRatio: "16:9",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Gentle, patient Sri Lankan barber trimming a 9-year-old Sri Lankan boy's hair, warm friendly atmosphere.`,
  },

  // HERITAGE TEXTURES & ORNAMENT
  {
    id: "texture-liyawel",
    section: "textures",
    publicId: "ruka-barber/textures/kandyan-liyawel-gold",
    tags: ["texture", "liyawel", "gold"],
    aspectRatio: "1:1",
    subject:
      "Seamless macro texture of hand-carved Kandyan liyawel botanical scroll filigree in burnished antique gold leaf over dark ebony wood, dramatic side light.",
  },
  {
    id: "texture-dumbara",
    section: "textures",
    publicId: "ruka-barber/textures/dumbara-weave-dark",
    tags: ["texture", "dumbara", "pattern"],
    aspectRatio: "1:1",
    subject:
      "Seamless close-up texture of traditional Sri Lankan Dumbara handloom geometric diamond weave in deep charcoal ebony with subtle raw gold silk threads.",
  },
  {
    id: "texture-moonstone",
    section: "textures",
    publicId: "ruka-barber/textures/sandakada-pahana-stone",
    tags: ["texture", "moonstone", "carving"],
    aspectRatio: "1:1",
    subject:
      "Architectural macro detail of a Sri Lankan Sandakada Pahana moonstone concentric lotus petal stone carving bathed in warm golden afternoon light.",
  },
  {
    id: "texture-teak",
    section: "textures",
    publicId: "ruka-barber/textures/ceylon-teak-grain",
    tags: ["texture", "teak", "wood"],
    aspectRatio: "1:1",
    subject:
      "Seamless luxury macro photograph of hand-oiled dark Ceylon teak wood grain with rich warm amber undertones.",
  },

  // ABOUT & CRAFT DETAILS
  {
    id: "about-hands-shears",
    section: "about",
    publicId: "ruka-barber/about/hands-shears-craft",
    tags: ["about", "craft", "hands"],
    aspectRatio: "4:3",
    subject: `${SRI_LANKAN_PEOPLE_RULE} Close-up of a Sri Lankan master barber's skilled hands holding brushed steel Japanese shears and tortoiseshell comb, warm tungsten rim light.`,
  },
  {
    id: "about-razor-detail",
    section: "about",
    publicId: "ruka-barber/about/brass-razor-detail",
    tags: ["about", "razor", "brass"],
    aspectRatio: "4:3",
    subject:
      "Macro editorial still life of an heirloom brass straight razor, badger hair shaving brush, and sandalwood bowl on dark teak wood, no people.",
  },
  {
    id: "about-colombo-sanctuary",
    section: "about",
    publicId: "ruka-barber/about/colombo-lounge-detail",
    tags: ["about", "lounge", "interior"],
    aspectRatio: "4:3",
    subject:
      "Quiet heritage grooming lounge corner in Colombo: carved teak paneling, brass sconce casting warm light, leather armchair, Ceylon tea service.",
  },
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
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function parseCloudinaryUrl(urlStr: string) {
  const parsed = new URL(urlStr);
  if (parsed.protocol !== "cloudinary:") {
    throw new Error("Invalid CLOUDINARY_URL protocol");
  }
  return {
    cloudName: parsed.hostname,
    apiKey: decodeURIComponent(parsed.username),
    apiSecret: decodeURIComponent(parsed.password),
  };
}

async function generateWithGemini(prompt: string, aspectRatio: string, apiKey: string): Promise<Buffer> {
  const models = [
    "imagen-3.0-generate-002",
    "gemini-2.5-flash-image",
    "gemini-2.0-flash-exp-image-generation",
  ];

  let lastError: Error | null = null;

  for (const model of models) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        if (model.startsWith("imagen-")) {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:predict?key=${apiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                instances: [{ prompt }],
                parameters: {
                  sampleCount: 1,
                  aspectRatio,
                  personGeneration: "allow_adult",
                },
              }),
            }
          );

          if (res.status === 429 || res.status >= 500) {
            await new Promise((r) => setTimeout(r, 2500 * attempt));
            continue;
          }
          if (!res.ok) {
            const errText = await res.text();
            throw new Error(`${model} HTTP ${res.status}: ${errText.slice(0, 200)}`);
          }
          const json = (await res.json()) as {
            predictions?: Array<{ bytesBase64Encoded?: string }>;
          };
          const b64 = json.predictions?.[0]?.bytesBase64Encoded;
          if (!b64) throw new Error(`${model} returned no image bytes`);
          return Buffer.from(b64, "base64");
        } else {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                  responseModalities: ["IMAGE", "TEXT"],
                },
              }),
            }
          );

          if (res.status === 429 || res.status >= 500) {
            await new Promise((r) => setTimeout(r, 2500 * attempt));
            continue;
          }
          if (!res.ok) {
            const errText = await res.text();
            throw new Error(`${model} HTTP ${res.status}: ${errText.slice(0, 200)}`);
          }
          const json = (await res.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ inlineData?: { data?: string } }> };
            }>;
          };
          const b64 = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)
            ?.inlineData?.data;
          if (!b64) throw new Error(`${model} returned no inlineData`);
          return Buffer.from(b64, "base64");
        }
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 1500 * attempt));
        }
      }
    }
  }

  throw lastError ?? new Error("All Gemini image generation models failed");
}

async function uploadToCloudinary(
  imageBuffer: Buffer,
  item: PromptItem,
  creds: { cloudName: string; apiKey: string; apiSecret: string }
) {
  const timestamp = Math.floor(Date.now() / 1000);
  const tags = item.tags.join(",");
  const paramsToSign = `overwrite=true&public_id=${item.publicId}&tags=${tags}&timestamp=${timestamp}${creds.apiSecret}`;
  const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(imageBuffer)], { type: "image/png" }), `${item.id}.png`);
  form.append("api_key", creds.apiKey);
  form.append("timestamp", String(timestamp));
  form.append("public_id", item.publicId);
  form.append("tags", tags);
  form.append("overwrite", "true");
  form.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${creds.cloudName}/image/upload`,
    { method: "POST", body: form }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Cloudinary upload failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  return (await res.json()) as {
    public_id: string;
    secure_url: string;
    width: number;
    height: number;
  };
}

async function main() {
  loadEnvFile();
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const onlyArg = args.find((a) => a.startsWith("--only="))?.split("=")[1];

  const manifestPath = path.resolve(process.cwd(), "scripts/image-manifest.json");
  const existing = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    : { generatedAt: null, images: {} };

  const items = onlyArg
    ? PROMPT_MANIFEST.filter((item) => item.id === onlyArg)
    : PROMPT_MANIFEST;

  if (dryRun) {
    console.log(`Dry run: ${items.length} prompt(s) validated.`);
    console.log(`CLOUDINARY_URL present: ${Boolean(process.env.CLOUDINARY_URL)}`);
    console.log(
      `GEMINI_API_KEY/GOOGLE_API_KEY present: ${Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)}`
    );
    return;
  }

  const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const cloudinaryUrl = process.env.CLOUDINARY_URL;

  if (!geminiKey) {
    console.error("Missing GEMINI_API_KEY (or GOOGLE_API_KEY) in environment or .env");
    process.exit(1);
  }
  if (!cloudinaryUrl) {
    console.error("Missing CLOUDINARY_URL in environment or .env");
    process.exit(1);
  }

  const creds = parseCloudinaryUrl(cloudinaryUrl);

  for (const item of items) {
    if (!onlyArg && existing.images[item.id]?.secureUrl) {
      console.log(`[skip] ${item.id} already in manifest`);
      continue;
    }

    const fullPrompt = `${STYLE_PREFIX} ${item.subject} ${NEGATIVE_GUARD}`;
    console.log(`[gen] ${item.id} (${item.aspectRatio})...`);
    const buffer = await generateWithGemini(fullPrompt, item.aspectRatio, geminiKey);
    const uploaded = await uploadToCloudinary(buffer, item, creds);

    existing.images[item.id] = {
      id: item.id,
      section: item.section,
      ...(item.categoryCode ? { categoryCode: item.categoryCode } : {}),
      publicId: uploaded.public_id,
      secureUrl: uploaded.secure_url,
      width: uploaded.width,
      height: uploaded.height,
      aspectRatio: item.aspectRatio,
    };
    existing.generatedAt = new Date().toISOString();
    fs.writeFileSync(manifestPath, JSON.stringify(existing, null, 2));
    console.log(`[ok] ${item.id} -> ${uploaded.secure_url}`);
    await new Promise((r) => setTimeout(r, 800));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
