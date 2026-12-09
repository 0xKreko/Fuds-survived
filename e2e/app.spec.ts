import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const SHOTS_DIR = path.join(process.cwd(), 'review-screenshots');
const LAUNCH_DIR = path.join(process.cwd(), 'launch-assets');

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

test.describe('HOW TOUGH ARE U ON BEAR MARKET — E2E & Visual QA', () => {
  test('full v2 flow: editorial hero -> forge reveal -> 3D card -> calibrator -> PNG/OG -> 1v1 -> leaderboard -> mobile', async ({
    page,
    request,
  }) => {
    ensureDir(SHOTS_DIR);
    ensureDir(LAUNCH_DIR);

    // 1. Desktop Editorial Landing (1280x800)
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /HOW TOUGH ARE U ON BEAR MARKET/i })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '01-landing-desktop.png'), fullPage: true });

    // 2. Enter handle -> Cinematic Forge Reveal
    await page.getByLabel('Your X handle').fill('0xKreko');
    await page.getByRole('button', { name: /test my toughness/i }).click();
    await page.waitForURL('**/u/0xKreko');
    await expect(page.getByText(/PRESSURE TEST/i)).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '02-reveal-beat1-desktop.png') });

    // Skip reveal to 3D Holographic Card
    await page.getByRole('button', { name: /skip/i }).click();
    await expect(page.getByText(/PROJECTED BULL PAYOFF/i).first()).toBeVisible();
    await expect(page.getByText(/IRON TITAN/i).first()).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '03-dossier-flex-desktop.png'), fullPage: true });

    // 3. Toggle Roast Mode
    await page.getByRole('button', { name: /^roast$/i }).click();
    await expect(page.getByText('ROAST', { exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: /^flex$/i }).click();

    // Verify Share-to-X intent href
    const shareHref = await page.getByRole('link', { name: /post payoff card to X/i }).getAttribute('href');
    expect(shareHref).toContain('https://x.com/intent/post?text=');
    expect(shareHref).toContain('0xKreko');

    // 4. Test 5-Second Bear Calibrator (preset + lock card)
    await page.getByRole('button', { name: /PSYCHOPATH/i }).click();
    await page.getByRole('button', { name: /LOCK MY REAL CARD/i }).click();
    await page.waitForURL(/\?skip=1&w=50/);
    await expect(page.getByText(/SELF-CHECKED/i).first()).toBeVisible();

    // 5. Verify PNG exports & Dynamic OG images with bespoke generated art and save fresh launch assets
    const assets: Array<{ url: string; saveTo?: string }> = [
      { url: '/api/card/0xKreko?format=feed&mode=flex', saveTo: path.join(LAUNCH_DIR, '0xKreko-feed-flex.png') },
      { url: '/api/card/0xKreko?format=story&mode=flex', saveTo: path.join(LAUNCH_DIR, '0xKreko-story-flex.png') },
      { url: '/api/card/0xKreko?format=feed&mode=roast', saveTo: path.join(LAUNCH_DIR, '0xKreko-feed-roast.png') },
      { url: '/api/card/trench_intern?format=feed&mode=flex', saveTo: path.join(LAUNCH_DIR, 'trench_intern-feed.png') },
      { url: '/api/card/ct_tourist?format=feed&mode=roast', saveTo: path.join(LAUNCH_DIR, 'ct_tourist-roast.png') },
      { url: '/api/card/vs/0xKreko/ct_tourist', saveTo: path.join(LAUNCH_DIR, 'vs-0xKreko-ct_tourist.png') },
      { url: '/api/og/0xKreko', saveTo: path.join(SHOTS_DIR, '07-og-0xKreko.png') },
      { url: '/api/og/vs/0xKreko/ct_tourist' },
    ];

    for (const item of assets) {
      const res = await request.get(item.url);
      expect(res.status(), `Status for ${item.url}`).toBe(200);
      expect(res.headers()['content-type']).toContain('image/png');
      const buf = await res.body();
      expect(buf.length, `PNG size for ${item.url}`).toBeGreaterThan(20_000);
      if (item.saveTo) fs.writeFileSync(item.saveTo, buf);
    }

    // 6. Test 1v1 Head-to-Head Showdown
    await page.goto('/vs/0xKreko/ct_tourist');
    await expect(page.getByText(/BEAR TOUGHNESS \/\/ 1V1 SHOWDOWN/i)).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '04-versus-desktop.png'), fullPage: true });

    // 7. Test Leaderboard
    await page.goto('/leaderboard');
    await expect(page.getByRole('heading', { name: /CONVICTION LEADERBOARD/i })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '05-leaderboard-desktop.png'), fullPage: true });

    // 8. Mobile Viewport (390x844) Landing & Card
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.screenshot({ path: path.join(SHOTS_DIR, '06-landing-mobile.png'), fullPage: true });

    await page.goto('/u/0xKreko?skip=1');
    await expect(page.getByText(/PROJECTED BULL PAYOFF/i).first()).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '08-dossier-mobile.png'), fullPage: true });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    expect(overflow).toBe(false);
  });
});
