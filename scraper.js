const puppeteer = require('puppeteer');

// This mirrors Scraper.cs logic: login, get notes, extract objects, return array
async function scrapeNotes(username, password) {
  console.log('Logging in & scraping notes...');
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://us.i.mi.com/', { waitUntil: 'networkidle0' });

  await page.waitForSelector('input[type="text"], input[type="email"], input[type="tel"]');
  await page.type('input[type="text"], input[type="email"], input[type="tel"]', username);
  await page.type('input[type="password"]', password);

  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: 'networkidle0' });

  await page.goto('https://us.i.mi.com/note', { waitUntil: 'networkidle0' });
  await page.waitForSelector('.note-list, .note-list-item, .mi-note-list');

  // DOM scrape: custom sesuai web Mi Cloud
  const notes = await page.evaluate(() => {
    const nodes = document.querySelectorAll('.note-list-item, .mi-note-list-item');
    return Array.from(nodes).map(item => ({
      title: item.querySelector('.note-title')?.innerText || 'Untitled',
      content: item.querySelector('.note-content, .note-text')?.innerText || '',
      date: item.querySelector('.note-date, .note-time')?.innerText || ''
    }));
  });
  await browser.close();
  return notes;
}
module.exports = { scrapeNotes };