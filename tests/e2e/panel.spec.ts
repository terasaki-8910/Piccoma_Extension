import { test, expect } from '@playwright/test';
import { mockSite, bootOnGenrePage } from './helpers';

// E1: パネル/起動ボタンがマウントされ、キーボードで開閉できる。
test('E1: 起動ボタンがマウントされ、キーボードで開閉できる', async ({ page }) => {
  await mockSite(page, { products: [] });
  await bootOnGenrePage(page);

  const launch = page.getByTestId('pk-launch');
  await expect(launch).toBeVisible();

  const panel = page.getByTestId('pk-panel');
  await expect(panel).toBeHidden();

  await launch.focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
});
