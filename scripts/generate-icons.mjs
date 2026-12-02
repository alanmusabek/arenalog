// Draws the PNG app icons (public/icons) without any image library: a pixel buffer is
// filled by hand and saved as PNG with Node's built-in zlib. Run: npm run generate:icons
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const NAVY = [19, 35, 58];
const ORANGE = [255, 122, 26];
const GREEN = [63, 191, 127];

function crc32(buffer) {
  let crc = -1;
  for (const byte of buffer) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function drawIcon(size, padding) {
  const pixels = Buffer.alloc(size * (size * 4 + 1));
  const center = size / 2;
  const radius = size * (0.27 - padding / 2);
  const ring = size * 0.075;
  const corner = size * 0.2;

  for (let y = 0; y < size; y++) {
    pixels[y * (size * 4 + 1)] = 0; // PNG filter type for this row
    for (let x = 0; x < size; x++) {
      const dx = x - center;
      const dy = y - center;
      const distance = Math.hypot(dx, dy);
      // rounded square background (full square for the maskable icon)
      const cx = Math.max(corner - x, 0, x - (size - corner));
      const cy = Math.max(corner - y, 0, y - (size - corner));
      const inside = padding > 0 || Math.hypot(cx, cy) <= corner;
      let color = NAVY;
      let alpha = inside ? 255 : 0;
      if (Math.abs(distance - radius) < ring / 2) color = ORANGE; // ball outline
      else if (distance < radius && (Math.abs(dx) < ring / 3 || Math.abs(dy) < ring / 3)) color = ORANGE; // seams
      else if (Math.abs(dy) < size * 0.06 && Math.abs(dx) > radius + ring && Math.abs(dx) < radius + ring + size * 0.11) color = GREEN; // dumbbell ends
      const offset = y * (size * 4 + 1) + 1 + x * 4;
      pixels.set([...color, alpha], offset);
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

mkdirSync("public/icons", { recursive: true });
writeFileSync("public/icons/icon-192.png", drawIcon(192, 0));
writeFileSync("public/icons/icon-512.png", drawIcon(512, 0));
writeFileSync("public/icons/icon-maskable-512.png", drawIcon(512, 0.08));
console.log("Icons written to public/icons");
