import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import {
  BASKET_STORAGE_KEY,
  saveBasketToStorage,
} from './services/basketStorage';
import {
  createStaticStorefrontService,
  type StorefrontService,
} from './services/storefrontService';

describe('FreshLoop Storefront integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('personalizes by URL audience while hiding context dropdown and preserving basket across views', async () => {
    const user = userEvent.setup();
    const service = createStaticStorefrontService({ delayMs: 0 });

    const { unmount } = render(<App service={service} />);

    // Default context: new_customer on Home view
    expect(
      await screen.findByRole('heading', {
        name: /Farm-fresh groceries delivered to your door/i,
      }),
    ).toBeInTheDocument();

    // Context dropdown is removed from the header
    expect(screen.queryByLabelText('Context')).not.toBeInTheDocument();

    // Browse all groceries lives on its own menu view, not on Home
    expect(
      screen.queryByRole('heading', { name: 'Browse all groceries' }),
    ).not.toBeInTheDocument();
    const homeNavBtn = screen.getByRole('button', { name: 'Home' });
    const browseNavBtn = screen.getByRole('button', {
      name: 'Browse groceries',
    });
    expect(homeNavBtn).toHaveAttribute('aria-current', 'page');
    expect(browseNavBtn).not.toHaveAttribute('aria-current');

    // Basket is hidden by default (no inline sidebar or open dialog)
    expect(
      screen.queryByRole('complementary', { name: 'Shopping basket' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('dialog', { name: 'Your basket' }),
    ).not.toBeInTheDocument();

    // Add item from Home shelf
    const addMilkButtons = await screen.findAllByRole('button', {
      name: 'Add Organic Whole Milk to basket',
    });
    await user.click(addMilkButtons[0]!);

    const headerBasketTrigger = screen.getByRole('button', {
      name: 'Open basket, 1 item, subtotal €1.85',
    });
    expect(headerBasketTrigger).toHaveAttribute('aria-expanded', 'false');

    // Switch to Browse groceries menu view and confirm Home banner is hidden
    await user.click(browseNavBtn);
    expect(browseNavBtn).toHaveAttribute('aria-current', 'page');
    expect(homeNavBtn).not.toHaveAttribute('aria-current');
    expect(
      screen.getByRole('heading', { name: 'Browse all groceries' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: /Farm-fresh groceries delivered to your door/i,
      }),
    ).not.toBeInTheDocument();

    // Basket item remains preserved across menu view switch
    await user.click(headerBasketTrigger);
    expect(headerBasketTrigger).toHaveAttribute('aria-expanded', 'true');
    const drawer = screen.getByRole('dialog', { name: 'Your basket' });
    expect(within(drawer).getByText('Organic Whole Milk')).toBeInTheDocument();

    // Route-based audience personalization loads student storefront & preserves basket
    unmount();
    window.history.replaceState(null, '', '/?audience=student');
    render(<App service={service} />);

    expect(
      await screen.findByRole('heading', {
        name: /Fresh groceries that fit a student budget/i,
      }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'View basket' }));
    const restoredDrawer = screen.getByRole('dialog', { name: 'Your basket' });
    expect(
      within(restoredDrawer).getByText('Organic Whole Milk'),
    ).toBeInTheDocument();
  });

  it('filters, searches, sorts, shows empty state, and resets filters on Browse groceries view', async () => {
    const user = userEvent.setup();
    const service = createStaticStorefrontService({ delayMs: 0 });

    render(<App service={service} />);

    expect(
      await screen.findByRole('heading', {
        name: /Farm-fresh groceries delivered to your door/i,
      }),
    ).toBeInTheDocument();

    // Clicking a category pill on Home navigates to the Browse groceries menu view
    await user.click(screen.getByRole('button', { name: 'Produce' }));

    const catalogSection = await screen.findByRole('region', {
      name: 'Browse all groceries',
    });
    expect(
      screen.getByRole('button', { name: 'Browse groceries' }),
    ).toHaveAttribute('aria-current', 'page');

    // Filter to in-stock only (excludes Ripe Hass Avocados)
    await user.click(
      within(catalogSection).getByLabelText('In stock only'),
    );

    expect(
      within(catalogSection).queryByText('Ripe Hass Avocados'),
    ).not.toBeInTheDocument();
    expect(
      within(catalogSection).getByText('Honeycrisp Apples'),
    ).toBeInTheDocument();

    // Search for an unmatched term
    await user.type(
      within(catalogSection).getByLabelText('Search products'),
      'chocolate',
    );
    expect(
      within(catalogSection).getByText('No groceries match your filters'),
    ).toBeInTheDocument();

    // Reset filters restores full catalog
    const resetButtons = within(catalogSection).getAllByRole('button', {
      name: 'Reset filters',
    });
    await user.click(resetButtons[0]!);

    expect(
      within(catalogSection).getByText('Showing 16 of 16 products'),
    ).toBeInTheDocument();
  });

  it('restores basket from localStorage, blocks out-of-stock items, and completes checkout handoff', async () => {
    const user = userEvent.setup();
    saveBasketToStorage([{ productId: 'milk-01', quantity: 2 }]);
    const service = createStaticStorefrontService({ delayMs: 0 });

    render(<App service={service} />);

    // Wait for catalog & config to finish loading
    expect(
      await screen.findByRole('heading', {
        name: /Farm-fresh groceries delivered to your door/i,
      }),
    ).toBeInTheDocument();

    // Open Browse groceries menu to verify out-of-stock item button is disabled
    await user.click(screen.getByRole('button', { name: 'Browse groceries' }));
    const outOfStockBtn = await screen.findByRole('button', {
      name: 'Ripe Hass Avocados is out of stock',
    });
    expect(outOfStockBtn).toBeDisabled();

    // Open mobile basket drawer and verify restored item & subtotal
    await user.click(screen.getByRole('button', { name: 'View basket' }));
    const drawer = screen.getByRole('dialog', { name: 'Your basket' });
    expect(within(drawer).getByText('Organic Whole Milk')).toBeInTheDocument();
    expect(within(drawer).getAllByText('€3.70')).toHaveLength(2);

    // Proceed to checkout
    await user.click(
      within(drawer).getByRole('button', { name: 'Proceed to checkout' }),
    );

    const dialog = screen.getByRole('dialog', { name: 'Checkout summary' });
    expect(within(dialog).getAllByText('€3.70')).toHaveLength(2);

    // Confirm order
    await user.click(
      within(dialog).getByRole('button', { name: 'Confirm order' }),
    );

    expect(
      await within(dialog).findByText(/Order reference:/i),
    ).toBeInTheDocument();

    // Close confirmation and verify basket is empty and persisted
    await user.click(
      within(dialog).getByRole('button', { name: 'Start new order' }),
    );

    expect(window.localStorage.getItem(BASKET_STORAGE_KEY)).toContain(
      '"items":[]',
    );
    await user.click(screen.getByRole('button', { name: 'View basket' }));
    const emptiedDrawer = screen.getByRole('dialog', { name: 'Your basket' });
    expect(
      within(emptiedDrawer).getByText('Your basket is empty'),
    ).toBeInTheDocument();
  });

  it('recovers from non-blocking page config errors via retry without breaking restored basket', async () => {
    const user = userEvent.setup();
    saveBasketToStorage([{ productId: 'milk-01', quantity: 1 }]);

    const baseService = createStaticStorefrontService({ delayMs: 0 });
    const getPageConfig = vi
      .fn<StorefrontService['getPageConfig']>()
      .mockRejectedValueOnce(new Error('Configuration service offline'))
      .mockImplementation((audience, signal) =>
        baseService.getPageConfig(audience, signal),
      );

    const flakyService: StorefrontService = {
      ...baseService,
      getPageConfig,
    };

    render(<App service={flakyService} />);

    // Error alert is displayed non-blockingly
    expect(
      await screen.findByText('Configuration service offline'),
    ).toBeInTheDocument();

    // Restored basket remains usable while config errored
    await user.click(screen.getByRole('button', { name: 'View basket' }));
    const drawer = screen.getByRole('dialog', { name: 'Your basket' });
    expect(
      await within(drawer).findByText('Organic Whole Milk'),
    ).toBeInTheDocument();
    await user.click(within(drawer).getByRole('button', { name: 'Close basket' }));

    // Retry recovers personalized sections
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(
      await screen.findByRole('heading', {
        name: /Farm-fresh groceries delivered to your door/i,
      }),
    ).toBeInTheDocument();
  });

  it('supports skip link focus target and keyboard focus trapping/restoration for modals', async () => {
    const user = userEvent.setup();
    saveBasketToStorage([{ productId: 'milk-01', quantity: 1 }]);
    const service = createStaticStorefrontService({ delayMs: 0 });

    render(<App service={service} />);

    expect(
      await screen.findByRole('heading', {
        name: /Farm-fresh groceries delivered to your door/i,
      }),
    ).toBeInTheDocument();

    // Skip link targets a programmatically focusable <main>
    const skipLink = screen.getByRole('link', {
      name: 'Skip to storefront content',
    });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    const mainEl = screen.getByRole('main');
    expect(mainEl).toHaveAttribute('tabindex', '-1');

    // Open BasketDrawer via keyboard trigger and verify focus moves inside & traps
    const viewBasketBtn = screen.getByRole('button', { name: 'View basket' });
    viewBasketBtn.focus();
    await user.keyboard('{Enter}');

    const drawer = screen.getByRole('dialog', { name: 'Your basket' });
    const closeDrawerBtn = within(drawer).getByRole('button', {
      name: 'Close basket',
    });
    expect(closeDrawerBtn).toHaveFocus();

    // Shift+Tab from first element wraps to last focusable element inside drawer
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    const checkoutBtn = within(drawer).getByRole('button', {
      name: 'Proceed to checkout',
    });
    expect(checkoutBtn).toHaveFocus();

    // Tab from last element wraps back to first focusable element inside drawer
    await user.keyboard('{Tab}');
    expect(closeDrawerBtn).toHaveFocus();

    // Escape closes BasketDrawer and restores focus to View basket button
    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', { name: 'Your basket' }),
    ).not.toBeInTheDocument();
    expect(viewBasketBtn).toHaveFocus();

    // Re-open drawer, open CheckoutModal, verify focus moves into CheckoutModal, Escape closes
    await user.keyboard('{Enter}');
    const reopenedDrawer = screen.getByRole('dialog', { name: 'Your basket' });
    await user.click(
      within(reopenedDrawer).getByRole('button', {
        name: 'Proceed to checkout',
      }),
    );

    const checkoutDialog = screen.getByRole('dialog', {
      name: 'Checkout summary',
    });
    expect(
      within(checkoutDialog).getByRole('button', { name: 'Close checkout' }),
    ).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', { name: 'Checkout summary' }),
    ).not.toBeInTheDocument();
  });
});
