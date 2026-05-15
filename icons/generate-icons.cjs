// Minimal pure-JS PNG icon generator — no deps required
// Generates: black rounded-square with white checkmark ✓
const fs = require('fs');
const zlib = require('zlib');

function crc32(buf) {
  let c = 0xffffffff;
  const t = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let v = i;
    for (let j = 0; j < 8; j++) v = (v & 1) ? (0xedb88320 ^ (v >>> 1)) : (v >>> 1);
    t[i] = v;
  }
  for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const t = Buffer.from(type);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

// For each pixel in [0,size), decide: background (white), foreground (black), or checkmark (white on black)
// Returns [r, g, b] triple
function getPixel(x, y, size) {
  const cx = size / 2, cy = size / 2;
  const r = size * 0.19; // corner radius
  const dx = Math.abs(x - cx), dy = Math.abs(y - cy);

  // Inside the rounded rectangle?
  const cornerDist = Math.sqrt(Math.max(0, dx - cx + r) ** 2 + Math.max(0, dy - cy + r) ** 2);
  const inside = (dx <= cx - r || dy <= cy - r) || (dx > cx - r && dy > cy - r && cornerDist <= r);

  if (!inside) return [250, 250, 250]; // outside — near-white

  // Draw checkmark: two line segments
  // Segment 1: (0.22, 0.48) → (0.40, 0.66)
  // Segment 2: (0.40, 0.66) → (0.78, 0.30)
  const pts = [
    { x1: 0.22, y1: 0.48, x2: 0.40, y2: 0.66 },
    { x1: 0.40, y1: 0.66, x2: 0.78, y2: 0.30 },
  ];

  let onCheck = false;
  for (const seg of pts) {
    const ax = seg.x1 * size, ay = seg.y1 * size;
    const bx = seg.x2 * size, by = seg.y2 * size;
    const abx = bx - ax, aby = by - ay;
    const len2 = abx * abx + aby * aby;
    if (len2 === 0) continue;
    const t = Math.max(0, Math.min(1, ((x - ax) * abx + (y - ay) * aby) / len2));
    const px = ax + t * abx, py = ay + t * aby;
    const dist = Math.sqrt((x - px) ** 2 + (y - py) ** 2);
    if (dist < size * 0.035) { onCheck = true; break; }
  }

  if (onCheck) return [255, 255, 255];
  return [26, 26, 26]; // dark background
}

function generatePNG(size) {
  // Build raw scanlines (RGB, filter byte 0 at start of each row)
  const rowBytes = 1 + size * 3;
  const raw = Buffer.alloc(size * rowBytes);
  for (let y = 0; y < size; y++) {
    const off = y * rowBytes;
    raw[off] = 0; // filter: None
    for (let x = 0; x < size; x++) {
      const [r, g, b] = getPixel(x, y, size);
      const p = off + 1 + x * 3;
      raw[p] = r; raw[p + 1] = g; raw[p + 2] = b;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), // PNG signature
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  return png;
}

// Generate
const sizes = [192, 512];
for (const s of sizes) {
  const buf = generatePNG(s);
  fs.writeFileSync(`icons/icon-${s}.png`, buf);
  console.log(`icons/icon-${s}.png — ${buf.length} bytes`);
}
console.log('Done!');
