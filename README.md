# Xiaomi Note Exporter (Node.js Port)

Export your notes stored on Mi Cloud to Markdown files.

This is a Node.js port of the C# [xiaomi-note-exporter](https://github.com/nogiszd/xiaomi-note-exporter) by [nogiszd](https://github.com/nogiszd).

## Features

- Scrapes your notes directly from [https://us.i.mi.com](https://us.i.mi.com)
- Manual sign-in via browser (safer than passing credentials)
- Exports all notes to a single `.md` file
- Downloads embedded images from notes
- Handles relative time parsing ("5 minutes ago")
- Handles simplified date formats ("12/25 14:30")
- Detects unsupported note types (mind-maps, sound notes)
- Optional CLI filter to export only notes containing specific text

## Prerequisites

- Node.js (v14 or higher)
- Google Chrome (used by Puppeteer)

## Installation

```bash
npm install
```

## Usage

### Basic Usage

```bash
node index.js
```

This will:
1. Open a browser window to Mi Cloud (headless: false)
2. **Login MANUAL** - Anda login sendiri di browser (karena ada CAPTCHA)
3. Setelah login berhasil, kembali ke terminal dan tekan Enter
4. Scrape semua notes secara otomatis
5. Export ke `./output/exported_notes_[timestamp].md`

### With Options

```bash
node index.js --output ./my-notes --note-filter "penting"
```

### Command-line Options

- `--output <folder>` - Output folder (default: `./output`)
- `--note-filter <text>` - Only export notes containing this text
- `--help, -h` - Show help message

**Note:** Username dan password TIDAK diperlukan karena login manual di browser.

## Output

- Notes are saved in a single Markdown file with `****` separators between notes
- Images are downloaded to `images_[timestamp]/` folder
- Each note includes its title and content
- Unsupported notes (mind-maps, sound notes) are marked as such

## How It Works

The scraper mimics the C# reference implementation:
1. Opens Mi Cloud notes page via Puppeteer
2. Waits for manual sign-in (safer than automated login)
3. Waits for the notes list to load
4. Iterates through each note, extracting:
   - Title
   - Content
   - Creation date (with smart parsing)
   - Embedded images
5. Exports everything to Markdown format

## Reference

Based on the original C# implementation: [nogiszd/xiaomi-note-exporter](https://github.com/nogiszd/xiaomi-note-exporter)

## License

This is a port of the original project. See the [original repository](https://github.com/nogiszd/xiaomi-note-exporter) for license information (GNU General Public License v3.0).
