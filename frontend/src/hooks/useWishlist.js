import { useState, useEffect, useCallback } from 'react';
import { wishlistService } from '../services/wishlistService.js';
import { productService } from '../services/productService.js';

export function useWishlist() {
  const [wishlistIds, setWishlistIds] = useState(() => wishlistService.getWishlist());
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const syncWishlist = useCallback(async () => {
    const ids = wishlistService.getWishlist();
    setWishlistIds(ids);
    setLoading(true);
    try {
      await productService.ensureLoaded();
      const prods = ids.map((id) => productService.getProductById(id)).filter(Boolean);
      setProducts(prods);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncWishlist();

    const handleWishlistUpdated = () => {
      syncWishlist();
    };

    const handleProductsChanged = () => {
      syncWishlist();
    };

    window.addEventListener('h2t:wishlist-updated', handleWishlistUpdated);
    window.addEventListener('h2t:products-changed', handleProductsChanged);

    return () => {
      window.removeEventListener('h2t:wishlist-updated', handleWishlistUpdated);
      window.removeEventListener('h2t:products-changed', handleProductsChanged);
    };
  }, [syncWishlist]);

  const toggleWishlist = useCallback(
    async (productId) => {
      const isAdded = await wishlistService.toggleWishlist(productId);
      syncWishlist();
      return isAdded;
    },
    [syncWishlist]
  );

  const isInWishlist = useCallback(
    (productId) => {
      return wishlistIds.includes(productId);
    },
    [wishlistIds]
  );

  return {
    wishlistIds,
    products,
    count: wishlistIds.length,
    loading,
    toggleWishlist,
    isInWishlist,
    refresh: syncWishlist,
  };
}

export default useWishlist;
