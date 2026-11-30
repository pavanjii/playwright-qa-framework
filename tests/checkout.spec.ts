import { test, expect } from './fixtures';
import { PRODUCTS, CUSTOMER } from '../data/shop';
import { parseMoney } from '../utils/money';

test.describe('US-3 Checkout', () => {
  test.beforeEach(async ({ loggedIn, inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.addToCart(PRODUCTS.bikeLight);
    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    await cartPage.checkout();
  });

  const missing = [
    { ac: 'AC-3.1', field: 'first name', info: { ...CUSTOMER, firstName: '' }, message: 'First Name is required' },
    { ac: 'AC-3.2', field: 'last name', info: { ...CUSTOMER, lastName: '' }, message: 'Last Name is required' },
    { ac: 'AC-3.3', field: 'postal code', info: { ...CUSTOMER, postalCode: '' }, message: 'Postal Code is required' },
  ];

  for (const c of missing) {
    test(`[${c.ac}] checkout is refused when the ${c.field} is missing`, async ({ checkoutPage }) => {
      await checkoutPage.fillInformation(c.info.firstName, c.info.lastName, c.info.postalCode);
      await checkoutPage.continue();
      await expect(checkoutPage.error).toContainText(c.message);
      await expect(checkoutPage.page).toHaveURL(/checkout-step-one\.html/);
    });
  }

  test('[AC-3.4] the order overview totals add up', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation(CUSTOMER.firstName, CUSTOMER.lastName, CUSTOMER.postalCode);
    await checkoutPage.continue();
    await expect(checkoutPage.page).toHaveURL(/checkout-step-two\.html/);
    await expect(checkoutPage.itemPrices).toHaveCount(2);

    const itemPrices = (await checkoutPage.itemPrices.allInnerTexts()).map(parseMoney);
    const itemTotal = parseMoney(await checkoutPage.subtotal.innerText());
    const tax = parseMoney(await checkoutPage.tax.innerText());
    const total = parseMoney(await checkoutPage.total.innerText());

    expect(itemPrices).toHaveLength(2);
    expect(itemTotal).toBeCloseTo(itemPrices.reduce((sum, price) => sum + price, 0), 2);
    expect(total).toBeCloseTo(itemTotal + tax, 2);
  });

  test('[AC-3.5] finishing the order shows the confirmation', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation(CUSTOMER.firstName, CUSTOMER.lastName, CUSTOMER.postalCode);
    await checkoutPage.continue();
    await checkoutPage.finish();

    await expect(checkoutPage.page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutPage.completeHeader).toContainText('Thank you for your order');
  });
});