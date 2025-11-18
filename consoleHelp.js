function printHelp() {
  console.log(`
Xiaomi Note Exporter
Export your notes stored on Mi Cloud to Markdown files

Usage:
  node index.js --username <MiCloudUsername> --password <MiCloudPassword> [--output <folder>] [--note-filter <text>] [--help]
Options:
  --username      Mi Cloud username (email/phone)
  --password      Mi Cloud password
  --output        Output folder for Markdown (default: ./output)
  --note-filter   Filter string, only export notes that contain this
  --help, -h      Show this help message
Example:
  node index.js --username email@domain.com --password pass123 --output ./notes
`);
}
module.exports = { printHelp };