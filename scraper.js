const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const https = require('https');
const { parseRelativeTime } = require('./relativeTimeParser');
const { tryParseMdHm } = require('./simplifiedDateParser');

// This mirrors the C# Scraper.cs logic
async function scrapeNotes(outputDir) {
  console.log('Membuka browser untuk Mi Cloud notes export...');
  
  const browser = await puppeteer.launch({ 
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    // args: ['--start-maximized'],
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--start-maximized'],
    defaultViewport: null
  });
  
  const page = await browser.newPage();
  
  // Navigate to Mi Cloud Notes
  const domain = 'us.i.mi.com';
  await page.goto(`https://${domain}/note/h5/?locale=en-US`, { 
    waitUntil: 'networkidle2',
    timeout: 60000 
  });

  console.log('\n[PENTING] Silakan login ke akun Mi Cloud Anda di browser.');
  console.log('Setelah berhasil login, tekan Enter di terminal ini...\n');
  
  // Wait for user to press Enter
  await new Promise(resolve => {
    const stdin = process.stdin;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    stdin.once('data', () => {
      stdin.setRawMode(false);
      stdin.pause();
      resolve();
    });
  });

  // Wait for the spinner to disappear and notes to load
  try {
    await page.waitForFunction(() => {
      const spinner = document.querySelector('body > div[class*="spinner"]');
      return spinner && spinner.style.display === 'none';
    }, { timeout: 30000 });
  } catch (e) {
    console.log('Spinner not found, continuing...');
  }

  // Wait for the create button to ensure we're logged in
  try {
    await page.waitForSelector('button[class*="btn-create"]', { timeout: 10000 });
  } catch (e) {
    console.error('\nUser didn\'t sign into Mi Cloud or account is invalid.');
    console.error('Application will exit now...');
    await browser.close();
    process.exit(1);
  }

  console.clear();
  console.log('Scraping notes...');

  // Get total notes count
  const notesCountText = await page.$eval('div[class*="note-count-select"]', el => el.textContent);
  const totalNotes = parseInt(notesCountText.replace(/\D/g, ''));
  console.log(`Total notes found: ${totalNotes}`);

  const notesList = await page.$('div[class*="note-list-items"]');
  if (!notesList) {
    console.error('Could not find notes list');
    await browser.close();
    return [];
  }

  const notes = [];
  let currentNote = 0;
  let isFirst = true;

  const timestampFormat = 'dd-MM-yyyy_HH-mm-ss';
  const currentExportDate = formatDate(new Date(), timestampFormat);
  const exportName = `exported_notes_${currentExportDate}`;
  const imagesDir = path.join(outputDir, `images_${currentExportDate}`);
  
  // Create images directory
  fs.mkdirSync(imagesDir, { recursive: true });

  while (currentNote < totalNotes) {
    const percentage = Math.round((currentNote / totalNotes) * 100);
    process.stdout.write(`\rParsed ${currentNote} notes out of ${totalNotes}... (${percentage}%)`);

    try {
      let element;
      if (!isFirst) {
        // Find the next note after the currently open one
        element = await page.$('div[class*="open"]:not([class*="note-list-items"]) + div');
        if (!element) {
          console.log('\nNo more notes found');
          break;
        }
      } else {
        // First note usually opens automatically
        element = await page.$('div[class*="open"]:not([class*="note-list-items"])');
        if (!element) {
          element = await page.$('div[class*="note-list-items"] > div:first-child');
        }
        isFirst = false;
      }

      if (!element) break;

      // Click to open the note
      await element.click();
      await page.waitForTimeout(200);

      // Get creation date
      const createdString = await element.$eval('div:nth-child(2) > div:first-child', el => el.textContent).catch(() => '');
      let createdDate = new Date();

      if (createdString.toLowerCase().includes('now')) {
        createdDate = new Date();
      } else if (createdString.toLowerCase().includes('yesterday')) {
        createdDate = new Date();
        createdDate.setDate(createdDate.getDate() - 1);
        createdDate.setHours(0, 0, 0, 0);
      } else if (createdString.endsWith('ago')) {
        try {
          createdDate = parseRelativeTime(createdString);
        } catch (e) {
          console.log(`\nCouldn't parse relative time: ${createdString}`);
        }
      } else {
        const simplifiedDate = tryParseMdHm(createdString);
        if (simplifiedDate) {
          createdDate = simplifiedDate;
        } else {
          try {
            createdDate = new Date(createdString);
          } catch (e) {
            console.log(`\nCouldn't parse date: ${createdString}`);
          }
        }
      }

      // Check if note is supported (has an icon in second div means it's a mind-map or sound note)
      const hasUnsupportedIcon = await element.$eval('div:nth-child(2)', el => {
        return el.querySelector('i') !== null;
      }).catch(() => false);

      if (hasUnsupportedIcon) {
        notes.push({
          title: '** Unsupported note type (Mind-map or Sound note) **',
          content: `Created at: ${formatDate(createdDate, 'dd/MM/yyyy HH:mm')}`,
          date: createdDate,
          images: []
        });
        
        // Scroll to next note
        await page.evaluate((el) => {
          el.parentElement.scrollBy(0, el.offsetHeight);
        }, element);
        
        currentNote++;
        continue;
      }

      // Wait for note content to load
      await page.waitForSelector('div[class*="origin-title"] > div', { timeout: 5000 }).catch(() => {});
      await page.waitForSelector('div[class*="pm-container"]', { timeout: 5000 }).catch(() => {});

      const title = await page.$eval('div[class*="origin-title"] > div', el => el.textContent).catch(() => 'Untitled');
      const content = await page.$eval('div[class*="pm-container"]', el => el.textContent).catch(() => '');

      // Get embedded images
      const images = await page.$$eval('div[class*="pm-container"] div[class*="image-view"] img', imgs => {
        return imgs.map(img => img.src);
      }).catch(() => []);

      // Download images
      const cookies = await page.cookies();
      const imageFiles = [];
      for (let i = 0; i < images.length; i++) {
        const imgSrc = images[i];
        const imgName = `note_img_${i}_${formatDate(createdDate, timestampFormat)}.png`;
        const imgPath = path.join(imagesDir, imgName);
        
        try {
          await saveImage(imgPath, imgSrc, domain, cookies);
          imageFiles.push(imgName);
        } catch (e) {
          console.log(`\n[ERROR] Couldn't fetch image: ${imgSrc}`);
        }
      }

      notes.push({
        title,
        content,
        date: createdDate,
        images: imageFiles
      });

      // Scroll to next note
      await page.evaluate((el) => {
        el.parentElement.scrollBy(0, el.offsetHeight);
      }, element);

      currentNote++;
    } catch (e) {
      console.error(`\nError processing note ${currentNote}:`, e.message);
      currentNote++;
    }
  }

  console.log(`\n\nCompleted! Successfully scraped ${notes.length} notes.`);
  await browser.close();
  
  return notes;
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

function saveImage(filePath, src, domain, cookies) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(filePath)) {
      resolve();
      return;
    }

    const url = src.startsWith('http') ? src : `https://${domain}${src}`;
    const cookieString = cookies.map(c => `${c.name}=${c.value}`).join('; ');

    const options = {
      headers: {
        'Cookie': cookieString,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    };

    https.get(url, options, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }

      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        fs.writeFileSync(filePath, buffer);
        resolve();
      });
    }).on('error', reject);
  });
}

module.exports = { scrapeNotes };