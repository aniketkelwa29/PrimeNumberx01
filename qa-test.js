const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  const widths = [320, 360, 375, 390, 414, 640, 720, 768, 900, 1024, 1180, 1280, 1440, 1920];
  const overflows = [];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(120);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      bodyScroll: document.body.scrollWidth,
    }));
    if (metrics.scrollWidth > metrics.clientWidth + 1 || metrics.bodyScroll > metrics.clientWidth + 1) {
      overflows.push({ width, ...metrics });
    }
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator(".cta-panel").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "qa-desktop-cta.png" });

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);

  // Filter interaction
  await page.locator('[data-filter="electronics"]').click();
  await page.waitForTimeout(200);
  const filterState = await page.evaluate(() => ({
    count: document.querySelectorAll(".product-card").length,
    label: document.querySelector("#product-count").textContent,
    active: document.querySelector(".filter-pill.is-active").textContent.trim(),
  }));

  // Search interaction
  await page.locator("#product-search").fill("Stainless");
  await page.waitForTimeout(200);
  const searchState = await page.evaluate(() => ({
    count: document.querySelectorAll(".product-card").length,
    label: document.querySelector("#product-count").textContent,
  }));

  // Clear filters
  await page.locator("#clear-filters").click();
  await page.waitForTimeout(200);
  const clearedState = await page.evaluate(() => ({
    count: document.querySelectorAll(".product-card").length,
    label: document.querySelector("#product-count").textContent,
  }));

  // Quick view
  await page.locator(".product-card .product-media").first().click();
  await page.waitForTimeout(300);
  const quickOpen = await page.evaluate(() => ({
    open: document.querySelector("#quick-dialog").open,
    title: document.querySelector("#quick-title")?.textContent,
  }));

  // Add from quick view -> cart opens
  await page.locator("#quick-dialog [data-add-to-cart]").click();
  await page.waitForTimeout(400);
  const cartState = await page.evaluate(() => ({
    open: document.querySelector("#cart-dialog").open,
    count: document.querySelector("[data-cart-count]").textContent,
    items: document.querySelectorAll(".cart-item").length,
    total: document.querySelector("[data-cart-total]").textContent,
    checkoutDisabled: document.querySelector("[data-checkout]").disabled,
  }));

  await page.screenshot({ path: "qa-desktop-cart.png" });
  await page.locator("[data-cart-close]").click();
  await page.waitForTimeout(300);

  // Remove from cart
  await page.locator("[data-cart-open]").click();
  await page.waitForTimeout(200);
  await page.locator("[data-remove-from-cart]").click();
  await page.waitForTimeout(200);
  const removedState = await page.evaluate(() => ({
    count: document.querySelector("[data-cart-count]").textContent,
    items: document.querySelectorAll(".cart-item").length,
    checkoutDisabled: document.querySelector("[data-checkout]").disabled,
  }));
  await page.locator("[data-cart-close]").click();
  await page.waitForTimeout(200);

  // Mobile menu
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await page.locator(".menu-toggle").click();
  await page.waitForTimeout(300);
  const menuState = await page.evaluate(() => ({
    expanded: document.querySelector(".menu-toggle").getAttribute("aria-expanded"),
    open: document.querySelector("#mobile-menu").classList.contains("is-open"),
    bodyLocked: document.querySelector("body").classList.contains("menu-open"),
  }));
  await page.screenshot({ path: "qa-mobile-menu.png" });
  await page.locator('.mobile-nav a[href="#marketplace"]').click();
  await page.waitForTimeout(500);

  // CTA mobile screenshot
  await page.locator(".cta-panel").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "qa-mobile-cta.png" });

  console.log(JSON.stringify({ overflows, filterState, searchState, clearedState, quickOpen, cartState, removedState, menuState, errors }, null, 2));

  await browser.close();
})();
