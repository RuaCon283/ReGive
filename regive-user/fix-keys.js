const fs = require('fs');
const path = 'regive-user/src/locales/en/common.json';
let c = fs.readFileSync(path, 'utf8');
// Replace mojibake keys with clean keys
c = c.replace(/á»—/g, 'mangDongHoTro');
c = c.replace(/á»—Desc/g, 'mangDongHoTroDesc');
fs.writeFileSync(path, c, 'utf8');
console.log('done');
