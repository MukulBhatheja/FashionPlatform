import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { ShoppingCart } from 'lucide-react';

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
        <p className="text-lg uppercase tracking-widest">LOADING...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/40 py-4">
        <div className="px-6 md:px-12 lg:px-24 flex justify-between items-center">
          <h1 className="text-2xl lg:text-3xl tracking-tighter font-bold uppercase">
            MARKETPLACE
          </h1>
          <Button
            onClick={() => navigate('/dashboard')}
            className="rounded-none bg-transparent border border-border text-foreground hover:bg-secondary px-6 py-3 uppercase tracking-[0.1em] text-sm font-bold transition-all"
            data-testid="back-to-dashboard-button"
          >
            DASHBOARD
          </Button>
        </div>
      </header>

      <div className="px-6 md:px-12 lg:px-24 py-24">
        {products.length === 0 ? (
          <div className="text-center py-32">
            <p className="text-xl text-muted-foreground">No products available yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-transparent border-none p-0 group cursor-pointer"
                onClick={() => navigate(`/product/${product.id}`)}
                data-testid={`product-card-${product.id}`}
              >
                <div className="aspect-[3/4] overflow-hidden bg-secondary mb-4">
                  {product.images && product.images[0] && (
                    <img
                      src={product.images[0]}
                      alt={product.category}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="text-left">
                  <h3 className="text-lg tracking-tight font-medium uppercase mb-1">
                    {product.category}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">by {product.designerName}</p>
                  <p className="text-xl font-medium tracking-tight">₹{product.sellingPrice}</p>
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