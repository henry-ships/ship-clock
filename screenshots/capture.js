const puppeteer = require('puppeteer');
const path = require('path');

async function captureScreenshots() {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  const htmlPath = `file://${path.join(__dirname, 'screenshot-generator.html')}`;
  await page.goto(htmlPath, { waitUntil: 'networkidle0' });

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
