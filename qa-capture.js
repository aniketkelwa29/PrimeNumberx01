const { chromium } = require("playwright");

const sections = ["categories", "marketplace", "why", "how-it-works", "faq"];

async function capture(width, height, prefix) {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `qa-${prefix}-hero.png` });

  for (const id of sections) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(750);
    await page.screenshot({ path: `qa-${prefix}-${id}.png` });
  }

  await page.locator(".site-footer").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `qa-${prefix}-footer.png` });

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `qa-${prefix}-top.png` });

  await browser.close();
}

(async () => {
  await capture(1440, 1000, "desktop");
  await capture(390, 844, "mobile");
})();
