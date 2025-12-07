/**
 * PWA 圖標生成腳本
 * 使用 sharp 庫從原始圖標生成不同尺寸的 PWA 圖標
 * 
 * 運行: node scripts/generate-icons.js
 */

import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const publicDir = join(__dirname, '../public');
const sourceIcon = join(publicDir, 'icon.png');

const sizes = [
  { name: 'icon-192x192.png', size: 192 },
  { name: 'icon-512x512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 },
];

async function generateIcons() {
  if (!existsSync(sourceIcon)) {
    console.error('❌ Source icon not found:', sourceIcon);
    process.exit(1);
  }

  console.log('🎨 Generating PWA icons from:', sourceIcon);

  for (const { name, size } of sizes) {
    const outputPath = join(publicDir, name);
    await sharp(sourceIcon)
      .resize(size, size, {
        fit: 'contain',
        background: { r: 253, g: 252, b: 248, alpha: 1 } // #fdfcf8
      })
      .png()
      .toFile(outputPath);
    console.log(`✅ Generated: ${name} (${size}x${size})`);
  }

  console.log('🎉 All PWA icons generated successfully!');
}

generateIcons().catch(console.error);
