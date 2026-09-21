import { useState, useEffect, useCallback } from 'react';
import { productService } from '../services/productService.js';

export function useProducts() {
  const [products, setProducts] = useState(() => productService.getAllProducts());
  const [loading, setLoading] = useState(() => !productService.isLoaded());

  const refreshProducts = useCallback(() => {
    setProducts([...productService.getAllProducts()]);
  }, []);

  useEffect(() => {
    let isMounted = true;

    productService.ensureLoaded().then(() => {
      if (isMounted) {
        setProducts([...productService.getAllProducts()]);
        setLoading(false);
      }
    });

    const handleProductsChanged = () => {
      if (isMounted) {
        refreshProducts();
      }
    };

    window.addEventListener('h2t:products-changed', handleProductsChanged);

    return () => {
      isMounted = false;
      window.removeEventListener('h2t:products-changed', handleProductsChanged);
    };
  }, [refreshProducts]);

  return {
    products,
    loading,
    refreshProducts,
    getProductById: (id) => productService.getProductById(id),
    fetchProductById: (id) => productService.fetchProductById(id),
    searchProducts: (q, limit) => productService.searchProducts(q, limit),
    formatPrice: (p) => productService.formatPrice(p),
  };
}

export default useProducts;
