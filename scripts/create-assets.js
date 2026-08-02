const fs = require('fs');
const path = require('path');

// Minimal 1x1 PNG files as placeholders
// Production build needs real images — but for preview build we just need valid PNG files

function createMinimalPNG(width, height, filepath) {
  // Minimal valid PNG: signature + IHDR + IDAT + IEND
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 2; // color type (RGB)
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  
  const crc32 = (buf) => {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) {
      crc ^= buf[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
      }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  };
  
  // Create a simple colored image (1024x1024 icon)
  const rawData = [];
  for (let y = 0; y < height; y++) {
    rawData.push(0); // filter byte
    for (let x = 0; x < width; x++) {
      rawData.push(0, 0, 0); // black pixels
    }
  }
  
  const zlib = require('zlib');
  const compressed = zlib.deflateSync(Buffer.from(rawData));
  
  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeB = Buffer.from(type);
    const crcInput = Buffer.concat([typeB, data]);
    const crcVal = Buffer.alloc(4);
    crcVal.writeUInt32BE(crc32(crcInput), 0);
    return Buffer.concat([len, typeB, data, crcVal]);
  }
  
  const chunks = [
    signature,
    makeChunk('IHDR', ihdrData),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ];
  
  fs.writeFileSync(filepath, Buffer.concat(chunks));
}

const assetsDir = path.join(__dirname, '..', 'assets');
createMinimalPNG(1024, 1024, path.join(assetsDir, 'icon.png'));
createMinimalPNG(1024, 1024, path.join(assetsDir, 'adaptive-icon.png'));
createMinimalPNG(1284, 2778, path.join(assetsDir, 'splash.png'));

console.log('Assets created successfully.');
