const fs = require('fs');
function ensureDirectoryExists(dirPath) {
  if(!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
}
module.exports = { ensureDirectoryExists };