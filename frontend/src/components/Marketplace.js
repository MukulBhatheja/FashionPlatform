import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShoppingBag } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const Marketplace = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await axios.get(`${BACKEND_URL}/api/products?status=Completed`);
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm uppercase tracking-widest text-muted-foreground">LOADING...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background animate-in">
      <div className="px-6 md:px-12 lg:px-24 py-12">
        <div className="mb-12">
          <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-2">MARKETPLACE</p>
          <h2 className="text-3xl lg:text-5xl tracking-tight font-bold">SHOP DESIGNS</h2>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-32 border border-border">
            <ShoppingBag className="w-8 h-8 mx-auto mb-4 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-lg text-muted-foreground mb-2">No products available yet</p>
            <p className="text-sm text-muted-foreground">Products appear here once the manufacturer completes production</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <div
                key={product.id}
                className="group cursor-pointer"
                onClick={() => navigate(`/product/${product.id}`)}
                data-testid={`product-card-${product.id}`}
              >
                <div className="aspect-[3/4] overflow-hidden bg-secondary mb-4">
                  {product.images && product.images[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.category}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="w-12 h-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="text-left">
                  <h3 className="text-sm tracking-tight font-medium uppercase mb-1">{product.category}</h3>
                  <p className="text-xs text-muted-foreground mb-2">by {product.designerName}</p>
                  <p className="text-lg font-medium tracking-tight">&#8377;{product.sellingPrice}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;
