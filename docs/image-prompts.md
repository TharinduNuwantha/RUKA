# RUKA BARBER — Editorial Image Generation Guide & Prompt Manifest

## 1. Reusable Prompt Template

```text
Editorial luxury photography for a modern Sri Lankan men's grooming house in Colombo 07.
Subject: [SUBJECT_DESCRIPTION].
People (if present): Authentically Sri Lankan (Sinhalese, Tamil, Muslim, or Burgher heritage),
natural South Asian features, skin tones, and hair textures; contemporary, well-groomed, real.
Lighting: Warm tungsten key light with subtle amber rim light, deep teak and ebony shadows.
Color palette: Deep teak wood, burnished brass, warm ivory, Ceylon tea-leaf green accents.
Camera: 85mm prime lens look, shallow depth of field, photorealistic editorial grain, crisp skin/hair detail.
Composition: [ASPECT_AND_FRAMING].
Strict exclusions: No text, no logos, no watermarks, no borders, no artificial plastic skin,
no distorted hands or fingers, no costumes or tourist stereotypes.
```

## 2. Negative-Prompt Checklist

- **No text / typography / watermarks / signage** in any generated frame
- **No synthetic logos** or brand marks
- **No distorted anatomy** (verify hands, fingers, scissor grip, and ears)
- **No generic non-South-Asian stock models** when depicting Sri Lankan clientele or craftsmen
- **No kitschy, costume-like, or tourist-brochure staging**
- **No harsh cool-blue studio lighting** (maintain warm Colombo tungsten + amber rim light)

## 3. Asset Categories

| Group | Count | Aspect | Cloudinary Folder |
|---|---:|---|---|
| Hero & Ambient | 4 | 16:9 / 4:3 | `ruka-barber/hero/` |
| Hairstyle Gallery | 12 | 3:4 | `ruka-barber/gallery/` |
| Service Categories | 8 | 16:9 | `ruka-barber/services/` |
| Heritage Textures & Ornament | 4 | 1:1 | `ruka-barber/textures/` |
| About & Craft Details | 3 | 4:3 | `ruka-barber/about/` |
