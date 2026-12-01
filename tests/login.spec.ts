import { test, expect } from './fixtures';
import { USERS } from '../data/users';

// The login tests must start signed out, so they ignore the saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('US-1 Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('[AC-1.1] a valid user lands on the products page with 6 products', async ({
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.items).toHaveCount(6);
  });

  const refused = [
    { ac: 'AC-1.2', name: 'a locked-out user is refused', username: USERS.locked.username, password: USERS.locked.password, message: 'locked out' },
    { ac: 'AC-1.3', name: 'a wrong password is refused', username: USERS.standard.username, password: 'wrong_password', message: 'do not match' },
    { ac: 'AC-1.4', name: 'a missing username is rejected', username: '', password: USERS.standard.password, message: 'Username is required' },
    { ac: 'AC-1.5', name: 'a missing password is rejected', username: USERS.standard.username, password: '', message: 'Password is required' },
  ];

  for (const c of refused) {
    test(`[${c.ac}] ${c.name}`, async ({ loginPage, page }) => {
      await loginPage.login(c.username, c.password);
      await expect(loginPage.error).toContainText(c.message);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  test('[AC-1.6] a visitor who is not logged in cannot open the products page directly', async ({
    page,
    loginPage,
  }) => {
    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText('logged in');
    await expect(loginPage.loginButton).toBeVisible();
  });
});
