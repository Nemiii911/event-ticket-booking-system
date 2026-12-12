import { test, expect } from '@playwright/test';
import path from 'node:path';

const SCREENSHOT_DIR = path.resolve(
  process.cwd(),
  '../evidence/WI-015/screenshots'
);

test.describe('EventPulse Full-Stack E2E (WI-015)', () => {
  test('Admin creates event & adds seats; User registers, searches, books, and cancels', async ({
    page,
  }) => {
    // 1. Admin login
    await page.goto('/login');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '01-login-page.png'),
      fullPage: true,
    });

    await page.getByLabel(/email/i).fill('admin@eventpulse.local');
    await page.getByLabel(/password/i).fill('AdminPassword123!');
    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(page.getByRole('heading', { name: /upcoming events/i })).toBeVisible();

    // 2. Navigate to Admin Dashboard & create an event
    await page.getByRole('link', { name: /admin/i }).click();
    await expect(
      page.getByRole('heading', { name: /admin event management/i })
    ).toBeVisible();

    await page.getByRole('button', { name: /create event/i }).click();
    const uniqueCode = `E2E-${Date.now().toString().slice(-4)}`;
    await page.getByLabel(/event code/i).fill(uniqueCode);
    await page.getByLabel(/category/i).fill('concert');
    await page.getByLabel(/event name/i).fill('E2E Live Symphony');
    await page.getByLabel(/venue/i).fill('Royal Concert Hall');
    await page.getByLabel(/date & time/i).fill('2027-08-20T19:30');
    await page.getByLabel(/ticket price/i).fill('85');
    await page.getByLabel(/seats available/i).fill('20');
    await page.getByRole('button', { name: /save event/i }).click();

    await expect(page.getByText('E2E Live Symphony', { exact: true }).first()).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '02-admin-dashboard.png'),
      fullPage: true,
    });

    // 3. Logout admin and register a regular user
    await page.getByRole('button', { name: /logout/i }).click();
    await page.goto('/register');

    const userEmail = `e2e.user.${Date.now()}@test.local`;
    await page.getByLabel(/full name/i).fill('E2E Test User');
    await page.getByLabel(/email/i).fill(userEmail);
    await page.getByLabel(/password/i).fill('UserPassword123!');
    await page.getByRole('button', { name: /create account/i }).click();

    await expect(page.getByRole('heading', { name: /upcoming events/i })).toBeVisible();

    // 4. Search for the event & book 3 tickets
    await page.getByPlaceholder(/search by event name/i).fill('E2E Live Symphony');
    await page.getByRole('button', { name: /search/i }).click();

    await expect(page.getByText('E2E Live Symphony', { exact: true }).first()).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '03-events-dashboard.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: /^book$/i }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByLabel(/number of tickets/i).fill('3');
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '04-booking-modal.png'),
      fullPage: true,
    });
    await page.getByRole('button', { name: /confirm booking/i }).click();

    await expect(page.getByText(/Booking confirmed/i)).toBeVisible();

    // 5. Go to My Bookings & cancel booking
    await page.getByRole('link', { name: /my bookings/i }).click();
    await expect(page.getByRole('heading', { name: /my bookings/i })).toBeVisible();
    await expect(page.getByText('E2E Live Symphony', { exact: true }).first()).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '05-my-bookings.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: /cancel booking/i }).first().click();
    await expect(page.getByText(/Booking cancelled/i)).toBeVisible();
    await expect(page.getByText('cancelled', { exact: true }).first()).toBeVisible();
  });
});
