const { scrapeNotes } = require('./scraper');
const { ensureDirectoryExists } = require('./fsutil');
const { exportNotesToMarkdown } = require('./markdown');

async function runMain({ username, password, output, noteFilter }) {
  ensureDirectoryExists(output);
  const notes = await scrapeNotes(username, password);
  const filtered = noteFilter && noteFilter.length > 0
    ? notes.filter(n => n.title.includes(noteFilter) || n.content.includes(noteFilter))
    : notes;
  await exportNotesToMarkdown(filtered, output);
}
module.exports = { runMain };