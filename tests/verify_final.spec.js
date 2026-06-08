import { test, expect } from '@playwright/test';

test('verify final fixes', async ({ page }) => {
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://localhost:3000');
  await page.waitForLoadState('networkidle');

  // 1. Verify Organic Layout
  console.log('Testing Organic Layout...');
  await page.click('text=Organic');
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'final_organic_layout.png' });

  // 2. Verify Timeline Filtering (v1.0)
  console.log('Testing Timeline v1.0...');
  const slider = await page.locator('input[type="range"]');
  await slider.fill('0');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'final_timeline_v1_0.png' });

  // 3. Verify Timeline Filtering (v1.1)
  console.log('Testing Timeline v1.1...');
  await slider.fill('1');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'final_timeline_v1_1.png' });

  // 4. Verify Particles (Wait a bit and capture)
  console.log('Capturing for particles...');
  await slider.fill('2');
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'final_canvas_v1_2_particles.png' });
});
