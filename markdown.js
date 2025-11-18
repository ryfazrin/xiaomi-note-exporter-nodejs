const fs = require('fs');
const path = require('path');

// Matches the C# SaveToFile format with **** separators
async function exportNotesToMarkdown(notes, outputDir) {
  if (notes.length === 0) {
    console.log('No notes to export');
    return;
  }

  const timestamp = formatDate(new Date(), 'dd-MM-yyyy_HH-mm-ss');
  const fileName = `exported_notes_${timestamp}.md`;
  const filePath = path.join(outputDir, fileName);

  let content = '';
  
  for (const note of notes) {
    content += '****\n';
    
    if (note.title) {
      content += `**${note.title}**\n`;
    }
    
    content += note.content + '\n';
    
    if (note.images && note.images.length > 0) {
      content += '\n';
      for (const img of note.images) {
        content += `![Image](images_${timestamp}/${img})\n`;
      }
    }
    
    content += '\n';
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`\nSuccessfully exported notes to ${fileName}\n`);
  console.log('Press any key to close application...');
}

function formatDate(date, format) {
  const pad = (n) => n.toString().padStart(2, '0');
  
  return format
    .replace('yyyy', date.getFullYear())
    .replace('MM', pad(date.getMonth() + 1))
    .replace('dd', pad(date.getDate()))
    .replace('HH', pad(date.getHours()))
    .replace('mm', pad(date.getMinutes()))
    .replace('ss', pad(date.getSeconds()));
}

module.exports = { exportNotesToMarkdown };