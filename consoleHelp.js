function printHelp() {
  console.log(`
Xiaomi Note Exporter (Node.js)
Export your notes stored on Mi Cloud to Markdown files

Usage:
  node index.js [--output <folder>] [--note-filter <text>] [--help]

Options:
  --output        Output folder for Markdown files (default: ./output)
  --note-filter   Filter string, only export notes that contain this text
  --help, -h      Show this help message

Cara Kerja:
  1. Aplikasi akan membuka browser window
  2. Login manual ke Mi Cloud di browser (karena ada CAPTCHA)
  3. Setelah login berhasil, tekan Enter di terminal
  4. Aplikasi akan scrape semua notes dan export ke Markdown

Example:
  node index.js --output ./my-notes --note-filter "penting"

Note: This is a Node.js port of the C# version from:
  https://github.com/nogiszd/xiaomi-note-exporter
`);
}
module.exports = { printHelp };