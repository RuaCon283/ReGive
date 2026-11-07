const fs = require('fs');
const path = require('path');

const viDir = path.join(__dirname, 'src', 'locales', 'vi');
const files = fs.readdirSync(viDir).filter(f => f.endsWith('.json'));

// Known mojibake patterns to fix
// These are the corrupted Vietnamese characters in the files
const mojibakeMap = {
  // Vietnamese characters that were corrupted
  'Ä\u0301': 'Đ',
  'á\u0302': 'ộ',
  'á\u0301': 'ế',
  'ì': 'ồ',
  // More general patterns
};

// Actually, let's try reading with different decode
function tryDecode(bytes, encodings) {
  for (const enc of encodings) {
    try {
      const txt = Buffer.from(bytes).toString(enc);
      return { encoding: enc, text: txt };
    } catch (e) {}
  }
  return null;
}

for (const file of files) {
  const filePath = path.join(viDir, file);
  const bytes = fs.readFileSync(filePath);
  
  // Try to find correct text
  const results = [];
  for (const enc of ['utf8', 'latin1', 'cp1258', 'windows-1258', 'ascii']) {
    try {
      const txt = bytes.toString(enc);
      results.push({ encoding: enc, text: txt });
    } catch (e) {}
  }
  
  // Print first 200 chars of each encoding
  const preview = results.map(r => `${r.encoding}: ${r.text.slice(0,120)}...`).join('\n  ');
  console.log(`\n=== ${file} ===`);
  console.log(preview);
}
