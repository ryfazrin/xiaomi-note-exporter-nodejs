const fs = require('fs');
const path = require('path');
const { escapeMarkdown, sanitizeFilename } = require('./extensions');

async function exportNotesToMarkdown(notes, output) {
  for(const note of notes) {
    const md = `# ${escapeMarkdown(note.title)}\n\n${escapeMarkdown(note.content)}\n\n*${note.date}*`;
    const fname = `${sanitizeFilename(note.title.replace(/\s+/g, '_'))}.md`;
    fs.writeFileSync(path.join(output, fname), md, 'utf8');
  }
  console.log(`${notes.length} notes exported to ${output}`);
}
module.exports = { exportNotesToMarkdown };