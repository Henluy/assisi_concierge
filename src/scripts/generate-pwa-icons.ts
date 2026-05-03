/**
 * Generate PWA icons (and screenshot stubs) from public/brand_logo.png.
 *
 * Outputs:
 *   public/icons/icon-{72,96,144,192,512}.png    (any-purpose)
 *   public/icons/maskable-{192,512}.png          (with safe area padding)
 *   public/icons/apple-touch-icon.png            (180x180)
 *   public/icons/screenshot-narrow.png           (1170x2532, mobile)
 *   public/icons/screenshot-wide.png             (1920x1080, desktop)
 *
 * Usage:
 *   npx tsx src/scripts/generate-pwa-icons.ts
 */

import path from "node:path";
import fs from "node:fs/promises";
import sharp from "sharp";

const ROOT = process.cwd();
const SOURCE = path.join(ROOT, "public", "brand_logo.png");
const OUT_DIR = path.join(ROOT, "public", "icons");

const ICON_SIZES = [72, 96, 144, 192, 512];
const MASKABLE_SIZES = [192, 512];
const APPLE_TOUCH_SIZE = 180;

const BG = "#F3F2ED"; // umbrian-stone
const ACCENT = "#2C3E50"; // assisi-blue (used for screenshot tints)

async function ensureDir(p: string) {
  await fs.mkdir(p, { recursive: true });
}

async function generateAnyPurpose() {
  for (const size of ICON_SIZES) {
    const out = path.join(OUT_DIR, `icon-${size}.png`);
    await sharp(SOURCE).resize(size, size, { fit: "cover" }).png().toFile(out);
    console.log(`✅ ${out}`);
  }
}

/** Maskable icons need a 20% safe area on every side. */
async function generateMaskable() {
  for (const size of MASKABLE_SIZES) {
    const inset = Math.round(size * 0.78);
    const padding = Math.round((size - inset) / 2);
    const out = path.join(OUT_DIR, `maskable-${size}.png`);

    const logo = await sharp(SOURCE)
      .resize(inset, inset, { fit: "contain", background: BG })
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: BG,
      },
    })
      .composite([{ input: logo, top: padding, left: padding }])
      .png()
      .toFile(out);
    console.log(`✅ ${out}`);
  }
}

async function generateAppleTouchIcon() {
  const out = path.join(OUT_DIR, "apple-touch-icon.png");
  await sharp(SOURCE)
    .resize(APPLE_TOUCH_SIZE, APPLE_TOUCH_SIZE, { fit: "cover" })
    .png()
    .toFile(out);
  console.log(`✅ ${out}`);
}

/**
 * Crude screenshot stubs — branded background + centered logo. These satisfy
 * the manifest "screenshots" requirement until real product screenshots are
 * captured.
 */
async function generateScreenshots() {
  await generateScreenshot({
    name: "screenshot-narrow.png",
    width: 1170,
    height: 2532,
    logoSize: 600,
  });
  await generateScreenshot({
    name: "screenshot-wide.png",
    width: 1920,
    height: 1080,
    logoSize: 600,
  });
}

async function generateScreenshot(opts: {
  name: string;
  width: number;
  height: number;
  logoSize: number;
}) {
  const out = path.join(OUT_DIR, opts.name);
  const logo = await sharp(SOURCE)
    .resize(opts.logoSize, opts.logoSize, { fit: "contain", background: BG })
    .png()
    .toBuffer();

  const top = Math.round((opts.height - opts.logoSize) / 2);
  const left = Math.round((opts.width - opts.logoSize) / 2);

  await sharp({
    create: {
      width: opts.width,
      height: opts.height,
      channels: 4,
      background: BG,
    },
  })
    .composite([{ input: logo, top, left }])
    .png()
    .toFile(out);
  console.log(`✅ ${out}`);
  void ACCENT;
}

async function main() {
  console.log("🎨 Generating PWA icons from", SOURCE);
  await ensureDir(OUT_DIR);
  const stats = await fs.stat(SOURCE).catch(() => null);
  if (!stats) {
    console.error(`❌ Source not found: ${SOURCE}`);
    process.exit(1);
  }
  await generateAnyPurpose();
  await generateMaskable();
  await generateAppleTouchIcon();
  await generateScreenshots();
  console.log("\n🎉 Done.");
}

main().catch((err) => {
  console.error("PWA icon generation failed:", err);
  process.exitCode = 1;
});
