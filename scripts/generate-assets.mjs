/**
 * Generates static brand assets from inline SVG sources:
 *   public/icon-192.png, icon-512.png, icon-maskable-512.png,
 *   public/apple-touch-icon.png (180), public/og.png (1200x630).
 * Run: node scripts/generate-assets.mjs  (requires sharp; dev dependency)
 */
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = join(root, "public");

const iconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#08111f"/>
  <path d="M18 50V14h28v8H28v7h15v8H28v13z" fill="#38bdf8"/>
</svg>`;

const ogSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0d2338"/>
      <stop offset="0.55" stop-color="#0a1a2e"/>
      <stop offset="1" stop-color="#07111f"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.18" r="0.7">
      <stop offset="0" stop-color="#1d6f8f" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#07111f" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g transform="translate(96 92)">
    <rect x="0" y="0" width="92" height="92" rx="22" fill="#0e2740" stroke="#2b6f8f" stroke-width="2"/>
    <path d="M26 70V22h40v11H38v9h21v11H38v17z" fill="#38bdf8"/>
  </g>
  <text x="212" y="160" font-family="DejaVu Sans, Arial, sans-serif" font-size="64" font-weight="800" letter-spacing="14" fill="#eaf6ff">FYNOU</text>
  <text x="96" y="330" font-family="DejaVu Sans, Arial, sans-serif" font-size="62" font-weight="800" fill="#ffffff">Physics you can <tspan fill="#38bdf8">see</tspan>, touch</text>
  <text x="96" y="408" font-family="DejaVu Sans, Arial, sans-serif" font-size="62" font-weight="800" fill="#ffffff">and understand.</text>
  <text x="98" y="486" font-family="DejaVu Sans, Arial, sans-serif" font-size="30" fill="#9db8d6">Curriculum-mapped interactive simulations for NEB Grade 12 Physics · Nepal</text>
  <text x="98" y="556" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" font-weight="700" fill="#5fd0f5">9 Chapter 1 experiments live · 186 subtopics planned</text>
</svg>`;

await sharp(Buffer.from(iconSvg)).resize(192, 192).png().toFile(join(pub, "icon-192.png"));
await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(join(pub, "icon-512.png"));
await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(join(pub, "icon-maskable-512.png"));
await sharp(Buffer.from(iconSvg)).resize(180, 180).png().toFile(join(pub, "apple-touch-icon.png"));
await sharp(Buffer.from(ogSvg)).png().toFile(join(pub, "og.png"));
console.log("Generated icon-192, icon-512, icon-maskable-512, apple-touch-icon, og.png");
