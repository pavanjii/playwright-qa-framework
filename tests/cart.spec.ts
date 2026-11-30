import { test, expect } from './fixtures';
import { PRODUCTS } from '../data/shop';

test.describe('US-2 Cart', () => {
  test('[AC-2.1] adding products updates the cart badge', async ({ loggedIn, inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await inventoryPage.addToCart(PRODUCTS.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveText('2');
  });

  test('[AC-2.2] added products appear in the cart', async ({ loggedIn, inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.addToCart(PRODUCTS.bikeLight);
    await inventoryPage.openCart();
    await cartPage.expectLoaded();

    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.items.filter({ hasText: PRODUCTS.backpack })).toHaveCount(1);
    await expect(cartPage.items.filter({ hasText: PRODUCTS.bikeLight })).toHaveCount(1);
  });

  test('[AC-2.3] removing a product updates the cart and the badge', async ({
    loggedIn,
    inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.addToCart(PRODUCTS.bikeLight);
    await inventoryPage.openCart();
    await cartPage.expectLoaded();

    await cartPage.remove(PRODUCTS.backpack);

    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.items.filter({ hasText: PRODUCTS.bikeLight })).toHaveCount(1);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
