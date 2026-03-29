import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const ProductDetail = () => {
  const { id } = useParams();
  const { user, checkAuth } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [size, setSize] = useState('M');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data } = await axios.get(`${BACKEND_URL}/api/products/${id}`);
      setProduct(data);
    } catch (error) {
      toast.error('Failed to load product');
      navigate('/marketplace');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    setPurchasing(true);
    try {
      await axios.post(
        `${BACKEND_URL}/api/orders`,
        {
          productId: id,
          size,
          quantity: parseInt(quantity)
        },
        { withCredentials: true }
      );
      toast.success('Purchase successful!');
      await checkAuth();
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Purchase failed');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg uppercase tracking-widest">LOADING...</p>
      </div>
    );
  }

  if (!product) return null;

  const totalPrice = product.sellingPrice * quantity;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/40 py-4">
        <div className="px-6 md:px-12 lg:px-24 flex justify-between items-center">
          <h1 className="text-2xl lg:text-3xl tracking-tighter font-bold uppercase">
            PRODUCT DETAIL
          </h1>
          <Button
            onClick={() => navigate('/marketplace')}
            className="rounded-none bg-transparent border border-border text-foreground hover:bg-secondary px-6 py-3 uppercase tracking-[0.1em] text-sm font-bold transition-all"
            data-testid="back-to-marketplace-button"
          >
            BACK
          </Button>
        </div>
      </header>

      <div className="px-6 md:px-12 lg:px-24 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-[3/4] bg-secondary">
            {product.images && product.images[0] && (
              <img
                src={product.images[0]}
                alt={product.category}
                className="w-full h-full object-cover"
                data-testid="product-detail-image"
              />
            )}
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-3xl lg:text-5xl tracking-tight font-bold uppercase mb-2">
                {product.category}
              </h2>
              <p className="text-base text-muted-foreground">Designed by {product.designerName}</p>
            </div>

            <div className="py-6 border-t border-b border-border">
              <p className="text-xl font-medium tracking-tight">₹{product.sellingPrice}</p>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                SIZE
              </label>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full border-b border-border bg-transparent px-0 py-3 focus:outline-none focus:border-primary transition-colors"
                data-testid="size-select"
              >
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
              </select>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                QUANTITY
              </label>
              <Input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="rounded-none border-b border-border bg-transparent px-0 py-4 focus-visible:ring-0 focus-visible:border-primary transition-colors"
                data-testid="quantity-input"
              />
            </div>

            <div className="py-6 border-t border-border">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm uppercase tracking-wider">TOTAL</span>
                <span className="text-2xl font-medium tracking-tight" data-testid="total-price">
                  ₹{totalPrice}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Your wallet balance: ₹{user?.walletBalance || 0}</p>
            </div>

            <Button
              onClick={handlePurchase}
              disabled={purchasing || totalPrice > (user?.walletBalance || 0)}
              className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 uppercase tracking-[0.1em] text-sm font-bold transition-all"
              data-testid="purchase-button"
            >
              {purchasing ? 'PROCESSING...' : totalPrice > (user?.walletBalance || 0) ? 'INSUFFICIENT BALANCE' : 'PURCHASE NOW'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;