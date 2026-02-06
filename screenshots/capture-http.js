const puppeteer = require('puppeteer');
const path = require('path');

async function captureScreenshots() {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  await page.goto('http://localhost:8765/screenshot-generator.html', { 
    waitUntil: 'networkidle0',
    timeout: 30000 
  });

  // Capture each screenshot
  for (let i = 1; i <= 4; i++) {
    const element = await page.$(`#shot${i}`);
    if (element) {
      await element.screenshot({ 
        path: path.join(__dirname, `screenshot-${i}.png`),
        type: 'png'
      });
      console.log(`Captured screenshot-${i}.png`);
    }
  }

  await browser.close();
  console.log('Done!');
}

captureScreenshots().catch(console.error);
