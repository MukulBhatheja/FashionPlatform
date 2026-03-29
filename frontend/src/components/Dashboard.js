import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from './ui/button';
import { Wallet, Package, ShoppingBag, Plus, ArrowRight } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'user') {
      if (user?.role === 'admin') navigate('/admin');
      else if (user?.role === 'manufacturer') navigate('/manufacturer');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [productsRes, ordersRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/products/my/designs`, { withCredentials: true }),
        axios.get(`${BACKEND_URL}/api/orders`, { withCredentials: true })
      ]);
      setProducts(productsRes.data);
      setOrders(ordersRes.data);
    } catch (error) {
      console.error('Failed to fetch data', error);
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

  const totalSold = products.reduce((acc, p) => acc + (p.soldCount || 0), 0);

  return (
    <div className="min-h-screen bg-background animate-in">
      <div className="px-6 md:px-12 lg:px-24 py-12">
        {/* Welcome */}
        <div className="mb-12">
          <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-2">WELCOME BACK</p>
          <h2 className="text-3xl lg:text-5xl tracking-tight font-bold">{user?.name}</h2>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16">
          <div className="bg-primary text-primary-foreground p-8 col-span-1 md:col-span-2" data-testid="wallet-card">
            <div className="flex items-center gap-2 mb-4">
              <Wallet className="w-5 h-5" strokeWidth={1.5} />
              <p className="text-xs tracking-[0.2em] uppercase font-bold opacity-80">WALLET BALANCE</p>
            </div>
            <p className="text-4xl lg:text-5xl font-bold tracking-tight mb-4" data-testid="wallet-balance">
              &#8377;{user?.walletBalance?.toFixed(2) || '0.00'}
            </p>
            <Button
              onClick={() => navigate('/wallet')}
              className="rounded-none bg-primary-foreground text-primary hover:bg-primary-foreground/90 px-4 py-2 uppercase tracking-[0.1em] text-xs font-bold"
              data-testid="view-wallet-button"
            >
              VIEW TRANSACTIONS <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </div>

          <div className="border border-border p-8" data-testid="designs-card">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-5 h-5" strokeWidth={1.5} />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">MY DESIGNS</p>
            </div>
            <p className="text-4xl font-bold tracking-tight">{products.length}</p>
          </div>

          <div className="border border-border p-8" data-testid="sold-card">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">TOTAL SOLD</p>
            </div>
            <p className="text-4xl font-bold tracking-tight">{totalSold}</p>
          </div>
        </div>

        {/* My Designs */}
        <div className="mb-8 flex justify-between items-center">
          <h3 className="text-xl tracking-tight font-medium uppercase">MY DESIGNS</h3>
          <Button
            onClick={() => navigate('/design-studio')}
            className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 uppercase tracking-[0.1em] text-xs font-bold transition-all"
            data-testid="create-design-button"
          >
            <Plus className="w-4 h-4 mr-1.5" /> CREATE NEW
          </Button>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20 border border-border mb-16">
            <Package className="w-8 h-8 mx-auto mb-4 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-muted-foreground mb-6">You haven't created any designs yet</p>
            <Button onClick={() => navigate('/design-studio')} className="rounded-none bg-primary text-primary-foreground px-8 py-4 uppercase tracking-[0.1em] text-xs font-bold" data-testid="start-designing-button">
              START DESIGNING
            </Button>
          </div>
        ) : (
          <div className="border border-border overflow-hidden mb-16">
            <table className="w-full" data-testid="designs-table">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">CATEGORY</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">PRICE</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">STATUS</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">SOLD</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                    <td className="p-4 text-sm">{product.category}</td>
                    <td className="p-4 text-sm">&#8377;{product.sellingPrice}</td>
                    <td className="p-4">
                      <span className={`inline-block border px-3 py-1 text-xs uppercase tracking-wider ${
                        product.status === 'Completed' ? 'border-green-600 text-green-600' : 'border-yellow-600 text-yellow-600'
                      }`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm">{product.soldCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Orders */}
        <div className="mb-8">
          <h3 className="text-xl tracking-tight font-medium uppercase">MY ORDERS</h3>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 border border-border">
            <ShoppingBag className="w-8 h-8 mx-auto mb-4 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-muted-foreground mb-6">No orders yet</p>
            <Button onClick={() => navigate('/marketplace')} className="rounded-none bg-primary text-primary-foreground px-8 py-4 uppercase tracking-[0.1em] text-xs font-bold" data-testid="browse-marketplace-button">
              BROWSE MARKETPLACE
            </Button>
          </div>
        ) : (
          <div className="border border-border overflow-hidden">
            <table className="w-full" data-testid="orders-table">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">PRODUCT</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">SIZE</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">QTY</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">TOTAL</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                    <td className="p-4 text-sm">{order.productName}</td>
                    <td className="p-4 text-sm">{order.size}</td>
                    <td className="p-4 text-sm">{order.quantity}</td>
                    <td className="p-4 text-sm">&#8377;{order.totalPrice}</td>
                    <td className="p-4">
                      <span className="inline-block border border-green-600 text-green-600 px-3 py-1 text-xs uppercase tracking-wider">
                        {order.status}
                      </span>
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

export default Dashboard;
