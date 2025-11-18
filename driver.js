const { scrapeNotes } = require('./scraper');
const { ensureDirectoryExists } = require('./fsutil');
const { exportNotesToMarkdown } = require('./markdown');

async function runMain({ output, noteFilter }) {
  ensureDirectoryExists(output);
  
  // User will sign in manually via the browser window
  const notes = await scrapeNotes(output);
  
  // Apply filter if specified
  const filtered = noteFilter && noteFilter.length > 0
    ? notes.filter(n => 
        (n.title && n.title.includes(noteFilter)) || 
        (n.content && n.content.includes(noteFilter))
      )
    : notes;
  
  if (filtered.length !== notes.length) {
    console.log(`Filtered to ${filtered.length} notes (from ${notes.length} total)`);
  }
  
  await exportNotesToMarkdown(filtered, output);
}

module.exports = { runMain };