import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const SRC_DIR = path.join(ROOT, 'src');
const RASTER_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.heic']);
const MAX_SOURCE_BYTES = 8 * 1024 * 1024;

const errors = [];

function walk(dir, callback) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, callback);
    } else {
      callback(fullPath);
    }
  }
}

walk(PUBLIC_DIR, (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  if (RASTER_EXTS.has(ext)) {
    const rel = path.relative(ROOT, filePath);
    errors.push(
      `Forbidden raster image in public/: ${rel}. Move under src/ so Sharp optimizes and strips EXIF/GPS metadata (BC PIPA).`,
    );
  }
});

walk(SRC_DIR, (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  if (RASTER_EXTS.has(ext)) {
    const stat = fs.statSync(filePath);
    if (stat.size > MAX_SOURCE_BYTES) {
      const rel = path.relative(ROOT, filePath);
      errors.push(`Oversized source image (${(stat.size / 1024 / 1024).toFixed(1)} MB > 8 MB): ${rel}`);
    }
  }
});

if (errors.length > 0) {
  console.error('Media hygiene check failed:\n' + errors.map((e) => `- ${e}`).join('\n'));
  process.exit(1);
}

console.log('Media hygiene check passed: 0 forbidden raster files in public/, all src/ media within size budget.');
