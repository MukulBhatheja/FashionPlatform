import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner';
import { ShoppingBag, ArrowLeft } from 'lucide-react';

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
        { productId: id, size, quantity: parseInt(quantity) },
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
        <p className="text-sm uppercase tracking-widest text-muted-foreground">LOADING...</p>
      </div>
    );
  }

  if (!product) return null;

  const totalPrice = product.sellingPrice * quantity;
  const isOwnDesign = user?.id === product.designerId;

  return (
    <div className="min-h-screen bg-background animate-in">
      <div className="px-6 md:px-12 lg:px-24 py-12">
        <button onClick={() => navigate('/marketplace')} className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground mb-8 hover:text-foreground transition-colors" data-testid="back-to-marketplace-button">
          <ArrowLeft className="w-4 h-4" /> BACK TO MARKETPLACE
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image */}
          <div className="aspect-[3/4] bg-secondary overflow-hidden">
            {product.images && product.images[0] ? (
              <img src={product.images[0]} alt={product.category} className="w-full h-full object-cover" data-testid="product-detail-image" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ShoppingBag className="w-16 h-16 text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-8">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-3">
                {product.category}
              </p>
              <h2 className="text-3xl lg:text-5xl tracking-tight font-bold uppercase mb-3">
                {product.category} DESIGN
              </h2>
              <p className="text-base text-muted-foreground">Designed by {product.designerName}</p>
            </div>

            <div className="py-6 border-t border-b border-border">
              <p className="text-3xl font-medium tracking-tight" data-testid="product-price">&#8377;{product.sellingPrice}</p>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">SIZE</label>
              <div className="flex gap-3">
                {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`w-12 h-12 border text-sm font-bold uppercase transition-all ${
                      size === s ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-foreground hover:border-primary'
                    }`}
                    data-testid={`size-${s}-button`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">QUANTITY</label>
              <Input
                type="number"
                min="1"
                max="10"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="rounded-none border-b border-border bg-transparent px-0 py-4 focus-visible:ring-0 focus-visible:border-primary w-24"
                data-testid="quantity-input"
              />
            </div>

            <div className="py-6 border-t border-border space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">TOTAL</span>
                <span className="text-2xl font-medium tracking-tight" data-testid="total-price">&#8377;{totalPrice}</span>
              </div>
              <p className="text-xs text-muted-foreground">Your wallet: &#8377;{user?.walletBalance?.toFixed(2) || '0.00'}</p>
            </div>

            <Button
              onClick={handlePurchase}
              disabled={purchasing || totalPrice > (user?.walletBalance || 0) || isOwnDesign}
              className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 uppercase tracking-[0.1em] text-sm font-bold transition-all hover:-translate-y-1 hover:shadow-xl"
              data-testid="purchase-button"
            >
              {purchasing ? 'PROCESSING...' : isOwnDesign ? 'CANNOT BUY OWN DESIGN' : totalPrice > (user?.walletBalance || 0) ? 'INSUFFICIENT BALANCE' : 'PURCHASE NOW'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
