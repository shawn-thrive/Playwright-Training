import { test, expect } from '@playwright/test';

// =============================================
// SAUCEDEMO END-TO-END TEST
// Training demo
// =============================================
//
// What this test covers:
//  1. Login
//  2. Product browsing
//  3. Adding items to cart
//  4. Checkout process
//  5. Order confirmation
//
// Website: https://www.saucedemo.com/
// =============================================

test.describe('Saucedemo - Full Shopping Flow', () => {

  // This runs before every test inside this describe block
  test.beforeEach(async ({ page }) => {
    // Navigate to the website
    await page.goto('https://www.saucedemo.com/');
  });

  // --------------------------------------------------
  // TEST 1: Login
  // --------------------------------------------------
  test('should log in successfully with valid credentials', async ({ page }) => {
    // STEP 1: Fill in the username field
    // page.fill() looks for the element using a selector, then types the value
    await page.fill('#user-name', 'standard_user');

    // STEP 2: Fill in the password field
    await page.fill('#password', 'secret_sauce');

    // STEP 3: Click the Login button
    await page.click('#login-button');

    // STEP 4: Assert that we are now on the products page
    // expect() is how we verify something is true
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');

    // Also verify the page title text is visible
    await expect(page.locator('.title')).toHaveText('Products');
  });

  // --------------------------------------------------
  // TEST 2: Login with wrong credentials (negative test)
  // --------------------------------------------------
  test('should show error message with invalid credentials', async ({ page }) => {
    await page.fill('#user-name', 'wrong_user');
    await page.fill('#password', 'wrong_password');
    await page.click('#login-button');

    // Check that an error message appears
    const errorMessage = page.locator('[data-test="error"]');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('Username and password do not match');
  });

  // --------------------------------------------------
  // TEST 3: Add item to cart and verify cart count
  // --------------------------------------------------
  test('should add a product to the cart', async ({ page }) => {
    // Login first
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', 'secret_sauce');
    await page.click('#login-button');

    // Add the first product to the cart
    // This button uses a specific data-test attribute as the selector
    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');

    // Verify the cart badge shows "1"
    const cartBadge = page.locator('.shopping_cart_badge');
    await expect(cartBadge).toHaveText('1');
  });

  // --------------------------------------------------
  // TEST 4: Full end-to-end checkout flow
  // --------------------------------------------------
  test('should complete a full purchase from login to order confirmation', async ({ page }) => {

    // === PHASE 1: Login ===
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', 'secret_sauce');
    await page.click('#login-button');
    await expect(page.locator('.title')).toHaveText('Products');

    // === PHASE 2: Add items to cart ===
    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
    await page.click('[data-test="add-to-cart-sauce-labs-bike-light"]');

    // Verify 2 items are in the cart
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');

    // === PHASE 3: Go to cart ===
    await page.click('.shopping_cart_link');
    await expect(page).toHaveURL('https://www.saucedemo.com/cart.html');

    // Verify the items are shown in the cart
    await expect(page.locator('.cart_item')).toHaveCount(2);

    // === PHASE 4: Start checkout ===
    await page.click('[data-test="checkout"]');
    await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-one.html');

    // === PHASE 5: Fill in shipping information ===
    await page.fill('[data-test="firstName"]', 'Juan');
    await page.fill('[data-test="lastName"]', 'dela Cruz');
    await page.fill('[data-test="postalCode"]', '4103');
    await page.click('[data-test="continue"]');

    // === PHASE 6: Review order summary ===
    await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-two.html');

    // Verify order summary shows the correct items
    await expect(page.locator('.cart_item')).toHaveCount(2);

    // Verify there is a total price displayed
    await expect(page.locator('.summary_total_label')).toBeVisible();

    // === PHASE 7: Finish the order ===
    await page.click('[data-test="finish"]');
    await expect(page).toHaveURL('https://www.saucedemo.com/checkout-complete.html');

    // === PHASE 8: Verify order confirmation ===
    await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
    await expect(page.locator('.complete-text')).toBeVisible();

    // Verify the "Back Home" button is available
    await expect(page.locator('[data-test="back-to-products"]')).toBeVisible();
  });

  // --------------------------------------------------
  // TEST 5: Logout
  // --------------------------------------------------
  test('should log out successfully', async ({ page }) => {
    // Login first
    await page.fill('#user-name', 'standard_user');
    await page.fill('#password', 'secret_sauce');
    await page.click('#login-button');

    // Open the hamburger menu
    await page.click('#react-burger-menu-btn');

    // Click logout link
    await page.click('#logout_sidebar_link');

    // Verify we are back on the login page
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.locator('#login-button')).toBeVisible();
  });

});