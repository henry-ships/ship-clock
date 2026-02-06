const puppeteer = require('puppeteer');
const path = require('path');

async function captureScreenshots() {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  // Convert WSL path to file:// URL that Windows Chrome understands
  const htmlPath = `file:///home/henry/.openclaw/workspace/projects/ship-clock/screenshots/screenshot-generator.html`;
  
  try {
    await page.goto(htmlPath, { waitUntil: 'networkidle0', timeout: 10000 });
  } catch (e) {
    // Try Windows-style path
    const winPath = 'file:///\\\\wsl.localhost\\Ubuntu\\home\\henry\\.openclaw\\workspace\\projects\\ship-clock\\screenshots\\screenshot-generator.html';
    await page.goto(winPath, { waitUntil: 'networkidle0' });
  }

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
