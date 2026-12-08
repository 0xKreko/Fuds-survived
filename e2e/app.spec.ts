import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const SHOTS_DIR = path.join(process.cwd(), 'review-screenshots');
const LAUNCH_DIR = path.join(process.cwd(), 'launch-assets');

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

test.describe('FUDS SURVIVED E2E & Visual Verification', () => {
  test('full demo user flow: landing -> reveal -> dossier controls -> PNG export -> share -> 1v1 -> leaderboard', async ({
    page,
    request,
  }) => {
    ensureDir(SHOTS_DIR);
    ensureDir(LAUNCH_DIR);

    // 1. Desktop Landing Page (1280x800)
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /HOW MANY FUDS/i })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '01-landing-desktop.png'), fullPage: true });

    // 2. Enter handle and navigate to reveal
    await page.getByLabel('Your X handle').fill('0xKreko');
    await page.getByRole('button', { name: /count my fuds/i }).click();
    await page.waitForURL('**/u/0xKreko');

    // Beat 1 of reveal should appear
    await expect(page.getByText(/UNSEALING CASE/i)).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '02-reveal-beat1-desktop.png') });

    // Skip reveal to full dossier card
    await page.getByRole('button', { name: /skip/i }).click();
    await expect(page.getByText(/FUD LOG \/\/ EVIDENCE TAGS/i)).toBeVisible();
    await expect(page.getByText(/EXHIBIT A/i)).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '03-dossier-flex-desktop.png'), fullPage: true });

    // 3. Toggle Roast Mode & verify copy switches
    await page.getByRole('button', { name: /roast mode/i }).click();
    await expect(page.getByText('ROAST MODE', { exact: true })).toBeVisible();

    // 4. Swap & Redact Rage Post
    await page.getByRole('button', { name: /redact rage/i }).click();
    await expect(page.getByText(/REDACTED BY DEFENDANT/i)).toBeVisible();
    await page.getByRole('button', { name: /show rage post/i }).click();
    await expect(page.getByText(/REDACTED BY DEFENDANT/i)).not.toBeVisible();

    // Switch back to flex mode and verify Share-to-X intent href
    await page.getByRole('button', { name: /flex mode/i }).click();
    const shareHref = await page.getByRole('link', { name: /post card to X/i }).getAttribute('href');
    expect(shareHref).toContain('https://x.com/intent/post?text=');
    expect(shareHref).toContain('0xKreko');

    // 5. Verify PNG exports & Dynamic OG images return valid PNGs (> 15KB) and save launch assets!
    const assetsToFetch: Array<{ url: string; saveTo?: string }> = [
      { url: '/api/card/0xKreko?format=feed&mode=flex', saveTo: path.join(LAUNCH_DIR, '0xKreko-feed-flex.png') },
      { url: '/api/card/0xKreko?format=story&mode=flex', saveTo: path.join(LAUNCH_DIR, '0xKreko-story-flex.png') },
      { url: '/api/card/0xKreko?format=feed&mode=roast', saveTo: path.join(LAUNCH_DIR, '0xKreko-feed-roast.png') },
      { url: '/api/card/trench_intern?format=feed&mode=flex', saveTo: path.join(LAUNCH_DIR, 'trench_intern-feed.png') },
      { url: '/api/card/ct_tourist?format=feed&mode=roast', saveTo: path.join(LAUNCH_DIR, 'ct_tourist-roast.png') },
      { url: '/api/card/vs/0xKreko/ct_tourist', saveTo: path.join(LAUNCH_DIR, 'vs-0xKreko-ct_tourist.png') },
      { url: '/api/og/0xKreko', saveTo: path.join(SHOTS_DIR, '07-og-0xKreko.png') },
      { url: '/api/og/vs/0xKreko/ct_tourist' },
    ];

    for (const item of assetsToFetch) {
      const res = await request.get(item.url);
      expect(res.status(), `Status for ${item.url}`).toBe(200);
      expect(res.headers()['content-type']).toContain('image/png');
      const buf = await res.body();
      expect(buf.length, `PNG size for ${item.url}`).toBeGreaterThan(15_000);
      if (item.saveTo) {
        fs.writeFileSync(item.saveTo, buf);
      }
    }

    // 6. Test 1v1 Head-to-Head Versus flow
    await page.getByLabel('Mutual X handle to challenge').fill('ct_tourist');
    await page.getByRole('button', { name: /run 1v1 card/i }).click();
    await page.waitForURL('**/vs/0xKreko/ct_tourist');
    await expect(page.getByText(/TRENCH SHOWDOWN/i)).toBeVisible();
    await expect(page.getByText(/mogged @ct_tourist/i)).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '04-versus-desktop.png'), fullPage: true });

    // 7. Test Leaderboard
    await page.goto('/leaderboard');
    await expect(page.getByRole('heading', { name: /TRENCH LEADERBOARD/i })).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '05-leaderboard-desktop.png'), fullPage: true });

    // 8. Test Mobile Viewport (390x844) on Landing & Dossier
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.screenshot({ path: path.join(SHOTS_DIR, '06-landing-mobile.png'), fullPage: true });

    await page.goto('/u/0xKreko?skip=1');
    await expect(page.getByText(/FUDS SURVIVED/i).first()).toBeVisible();
    await page.screenshot({ path: path.join(SHOTS_DIR, '08-dossier-mobile.png'), fullPage: true });

    // Verify no horizontal overflow on mobile
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    expect(overflow).toBe(false);
  });
});
