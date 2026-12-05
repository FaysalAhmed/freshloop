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

  it('switches personalization contexts while preserving basket state', async () => {
    const user = userEvent.setup();
    const service = createStaticStorefrontService({ delayMs: 0 });

    render(<App service={service} />);

    // Default context: new_customer
    expect(
      await screen.findByRole('heading', {
        name: /Farm-fresh groceries delivered to your door/i,
      }),
    ).toBeInTheDocument();

    // Add item from catalog
    const addMilkButtons = await screen.findAllByRole('button', {
      name: 'Add Organic Whole Milk to basket',
    });
    await user.click(addMilkButtons[0]!);

    expect(
      screen.getByRole('button', {
        name: 'Open basket, 1 item, subtotal €1.85',
      }),
    ).toBeInTheDocument();

    // Switch to student context
    await user.selectOptions(screen.getByLabelText('Context'), 'student');

    expect(
      await screen.findByRole('heading', {
        name: /Fresh groceries that fit a student budget/i,
      }),
    ).toBeInTheDocument();

    // Basket item remains preserved across context switch
    await user.click(screen.getByRole('button', { name: 'View basket' }));
    const drawer = screen.getByRole('dialog', { name: 'Your basket' });
    expect(within(drawer).getByText('Organic Whole Milk')).toBeInTheDocument();
  });

  it('filters, searches, sorts, shows empty state, and resets filters', async () => {
    const user = userEvent.setup();
    const service = createStaticStorefrontService({ delayMs: 0 });

    render(<App service={service} />);

    const catalogSection = await screen.findByRole('region', {
      name: 'Browse all groceries',
    });
    expect(
      await within(catalogSection).findByText('Showing 16 of 16 products'),
    ).toBeInTheDocument();

    // Click category pill in navigation
    await user.click(screen.getByRole('button', { name: 'Produce' }));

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

    // Out-of-stock item button is disabled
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
});
