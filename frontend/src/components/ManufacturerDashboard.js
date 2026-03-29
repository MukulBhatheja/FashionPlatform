import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from './ui/button';
import { LogOut, CheckCircle, Wallet } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const ManufacturerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'manufacturer') {
      navigate('/dashboard');
      return;
    }
    fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    try {
      const { data } = await axios.get(`${BACKEND_URL}/api/products?status=In Production`);
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsCompleted = async (productId) => {
    try {
      await axios.patch(
        `${BACKEND_URL}/api/products/${productId}/status`,
        null,
        {
          params: { status: 'Completed' },
          withCredentials: true
        }
      );
      toast.success('Product marked as completed');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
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
            MANUFACTURER DASHBOARD
          </h1>
          <Button
            onClick={handleLogout}
            className="rounded-none bg-transparent border border-border text-foreground hover:bg-secondary px-6 py-3 uppercase tracking-[0.1em] text-sm font-bold transition-all"
            data-testid="logout-button"
          >
            <LogOut className="w-4 h-4 mr-2" />
            LOGOUT
          </Button>
        </div>
      </header>

      <div className="px-6 md:px-12 lg:px-24 py-12">
        <div className="mb-12">
          <h2 className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-4">
            WELCOME
          </h2>
          <h3 className="text-3xl lg:text-5xl tracking-tight font-bold mb-8">
            {user?.name}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-primary text-primary-foreground border-none p-8 relative overflow-hidden" data-testid="wallet-card">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <Wallet className="w-5 h-5" />
                <p className="text-xs tracking-[0.2em] uppercase font-bold">WALLET BALANCE</p>
              </div>
              <p className="text-4xl font-bold tracking-tight" data-testid="wallet-balance">
                ₹{user?.walletBalance?.toFixed(2) || '0.00'}
              </p>
            </div>
          </div>

          <div className="bg-background border border-border p-8" data-testid="pending-card">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5" />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">
                PENDING PRODUCTION
              </p>
            </div>
            <p className="text-4xl font-bold tracking-tight">{products.length}</p>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xl lg:text-2xl tracking-tight font-medium uppercase">PRODUCTION QUEUE</h3>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-16 border border-border">
            <p className="text-muted-foreground">No products in production queue</p>
          </div>
        ) : (
          <div className="bg-background border border-border overflow-hidden">
            <table className="w-full" data-testid="production-table">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">DESIGNER</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">CATEGORY</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">PRICE</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">STATUS</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                    <td className="p-4">{product.designerName}</td>
                    <td className="p-4">{product.category}</td>
                    <td className="p-4">₹{product.sellingPrice}</td>
                    <td className="p-4">
                      <span className="rounded-full border border-yellow-600 text-yellow-600 px-3 py-1 text-xs uppercase tracking-wider">
                        {product.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <Button
                        onClick={() => markAsCompleted(product.id)}
                        className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 uppercase tracking-[0.1em] text-xs font-bold transition-all"
                        data-testid={`mark-complete-${product.id}`}
                      >
                        MARK COMPLETE
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManufacturerDashboard;