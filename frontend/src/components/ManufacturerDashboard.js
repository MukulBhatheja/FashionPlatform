import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from './ui/button';
import { CheckCircle, Wallet, Factory, Eye } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const ManufacturerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [inProduction, setInProduction] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');

  useEffect(() => {
    if (user?.role !== 'manufacturer') {
      navigate('/dashboard');
      return;
    }
    fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    try {
      const [prodRes, compRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/products?status=In Production`),
        axios.get(`${BACKEND_URL}/api/products?status=Completed`)
      ]);
      setInProduction(prodRes.data);
      setCompleted(compRes.data);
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
        { status: 'Completed' },
        { withCredentials: true }
      );
      toast.success('Product marked as completed and is now live in the store');
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm uppercase tracking-widest text-muted-foreground">LOADING...</p>
      </div>
    );
  }

  const currentProducts = tab === 'pending' ? inProduction : completed;

  return (
    <div className="min-h-screen bg-background animate-in">
      <div className="px-6 md:px-12 lg:px-24 py-12">
        <div className="mb-12">
          <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-2">MANUFACTURER</p>
          <h2 className="text-3xl lg:text-5xl tracking-tight font-bold">{user?.name}</h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-primary text-primary-foreground p-8" data-testid="wallet-card">
            <div className="flex items-center gap-2 mb-4">
              <Wallet className="w-5 h-5" strokeWidth={1.5} />
              <p className="text-xs tracking-[0.2em] uppercase font-bold opacity-80">EARNINGS</p>
            </div>
            <p className="text-4xl font-bold tracking-tight" data-testid="wallet-balance">
              &#8377;{user?.walletBalance?.toFixed(2) || '0.00'}
            </p>
          </div>
          <div className="border border-border p-8" data-testid="pending-card">
            <div className="flex items-center gap-2 mb-4">
              <Factory className="w-5 h-5" strokeWidth={1.5} />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">IN PRODUCTION</p>
            </div>
            <p className="text-4xl font-bold tracking-tight">{inProduction.length}</p>
          </div>
          <div className="border border-border p-8" data-testid="completed-card">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5" strokeWidth={1.5} />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">COMPLETED</p>
            </div>
            <p className="text-4xl font-bold tracking-tight">{completed.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0 mb-8 border-b border-border">
          <button
            onClick={() => setTab('pending')}
            className={`px-6 py-3 text-xs uppercase tracking-widest font-bold transition-colors ${
              tab === 'pending' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="tab-pending"
          >
            IN PRODUCTION ({inProduction.length})
          </button>
          <button
            onClick={() => setTab('completed')}
            className={`px-6 py-3 text-xs uppercase tracking-widest font-bold transition-colors ${
              tab === 'completed' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}
            data-testid="tab-completed"
          >
            COMPLETED ({completed.length})
          </button>
        </div>

        {currentProducts.length === 0 ? (
          <div className="text-center py-20 border border-border">
            <Factory className="w-8 h-8 mx-auto mb-4 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-muted-foreground">
              {tab === 'pending' ? 'No products in production queue' : 'No completed products yet'}
            </p>
          </div>
        ) : (
          <div className="border border-border overflow-hidden">
            <table className="w-full" data-testid="production-table">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">DESIGNER</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">CATEGORY</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">PRICE</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">SOLD</th>
                  {tab === 'pending' && (
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">ACTION</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {currentProducts.map((product) => (
                  <tr key={product.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                    <td className="p-4 text-sm">{product.designerName}</td>
                    <td className="p-4 text-sm">{product.category}</td>
                    <td className="p-4 text-sm">&#8377;{product.sellingPrice}</td>
                    <td className="p-4 text-sm">{product.soldCount}</td>
                    {tab === 'pending' && (
                      <td className="p-4">
                        <Button
                          onClick={() => markAsCompleted(product.id)}
                          className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 uppercase tracking-[0.1em] text-xs font-bold"
                          data-testid={`mark-complete-${product.id}`}
                        >
                          <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                          MARK COMPLETE
                        </Button>
                      </td>
                    )}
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
