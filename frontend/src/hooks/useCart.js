import { useState, useEffect, useCallback } from 'react';
import { cartService } from '../services/cartService.js';

export function useCart() {
  const [items, setItems] = useState(() => cartService.getItems());
  const [count, setCount] = useState(() => cartService.getCount());
  const [subtotal, setSubtotal] = useState(() => cartService.getSubtotal());
  const [appliedVoucher, setAppliedVoucher] = useState(() => cartService.getAppliedVoucher());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const syncCart = useCallback(() => {
    setItems(cartService.getItems());
    setCount(cartService.getCount());
    setSubtotal(cartService.getSubtotal());
    setAppliedVoucher(cartService.getAppliedVoucher());
  }, []);

  useEffect(() => {
    const handleCartUpdated = () => {
      syncCart();
    };

    const handleOpenDrawer = () => {
      setIsDrawerOpen(true);
    };

    window.addEventListener('h2t:cart-updated', handleCartUpdated);
    window.addEventListener('h2t:open-cart-drawer', handleOpenDrawer);

    return () => {
      window.removeEventListener('h2t:cart-updated', handleCartUpdated);
      window.removeEventListener('h2t:open-cart-drawer', handleOpenDrawer);
    };
  }, [syncCart]);

  const discount = cartService.getDiscountAmount(subtotal);
  const total = Math.max(0, subtotal - discount);

  const addItem = useCallback(
    async (product, qty = 1, selectedColor, selectedSize) => {
      const res = await cartService.addItem(product, qty, selectedColor, selectedSize);
      syncCart();
      return res;
    },
    [syncCart]
  );

  const updateQuantity = useCallback(
    async (itemId, qty) => {
      const res = await cartService.updateQuantity(itemId, qty);
      syncCart();
      return res;
    },
    [syncCart]
  );

  const removeItem = useCallback(
    async (itemId) => {
      const res = await cartService.removeItem(itemId);
      syncCart();
      return res;
    },
    [syncCart]
  );

  const clearCart = useCallback(async () => {
    const res = await cartService.clearCart();
    syncCart();
    return res;
  }, [syncCart]);

  const applyVoucher = useCallback(
    (code) => {
      const res = cartService.applyVoucher(code);
      syncCart();
      return res;
    },
    [syncCart]
  );

  const removeVoucher = useCallback(() => {
    cartService.removeVoucher();
    syncCart();
  }, [syncCart]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen((prev) => !prev), []);

  return {
    items,
    count,
    subtotal,
    discount,
    total,
    appliedVoucher,
    isDrawerOpen,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyVoucher,
    removeVoucher,
    openDrawer,
    closeDrawer,
    toggleDrawer,
    FREE_SHIPPING_THRESHOLD: cartService.FREE_SHIPPING_THRESHOLD,
  };
}

export default useCart;
