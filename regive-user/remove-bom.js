const fs = require('fs');
const path = 'regive-user/src/locales/en/common.json';
let c = fs.readFileSync(path, 'utf8');
// Remove BOM if present
c = c.replace(/^\uFEFF/, '');
fs.writeFileSync(path, c, 'utf8');
console.log('done');
