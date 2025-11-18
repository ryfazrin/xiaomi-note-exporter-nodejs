# Xiaomi Note Exporter (Node.js Port)

Export your notes stored on Mi Cloud to Markdown files.

- Scrapes your notes directly from [https://us.i.mi.com](https://us.i.mi.com).
- Exports as `.md` files per-note, with optional CLI filter.
- Adopts modular structure & logic similar to C# [original repo](https://github.com/nogiszd/xiaomi-note-exporter).

## Usage

1. Install dependencies:  
   `npm install`
2. Run:  
   `node index.js --username <your-email/phone> --password <your-password> [--output ./notes] [--note-filter text]`

If username/password isn't passed, use interactive mode.

## Output

- Notes saved in output folder as Markdown per note.

## LICENSE

See original repository for license.
