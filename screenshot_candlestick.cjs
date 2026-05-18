const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 1000 });
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  
  await page.goto('http://localhost:5173/stock/RELIANCE', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 4000));
  
  // Click on the candlestick toggle button
  // Let's find buttons inside the page and click the one with the candlestick icon or matching style
  // Wait, let's look at the toggle button inside the header card. It has a red/green vertical bar icon.
  // Let's select buttons and look for any button that toggles.
  const buttons = await page.$$('button');
  let toggleBtn = null;
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent, btn);
    console.log('Button text:', text);
  }
  
  // Let's click the last button on the right in the chart header segment (which is the chart style toggle)
  const buttonsLength = buttons.length;
  if (buttonsLength > 0) {
    toggleBtn = buttons[buttonsLength - 1]; // standard position for candlestick toggle
    console.log('Clicking style toggle...');
    await toggleBtn.click();
    await new Promise(r => setTimeout(r, 3000));
  }
  
  await page.screenshot({ path: 'reliance_candlestick.png' });
  await browser.close();
  console.log('Candlestick screenshot saved!');
})();
