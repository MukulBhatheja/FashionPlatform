import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from './ui/button';
import { Wallet, Package, ShoppingBag, LogOut, Plus } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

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
            DASHBOARD
          </h1>
          <div className="flex gap-4">
            <Button
              onClick={() => navigate('/marketplace')}
              className="rounded-none bg-transparent border border-border text-foreground hover:bg-secondary px-6 py-3 uppercase tracking-[0.1em] text-sm font-bold transition-all"
              data-testid="marketplace-button"
            >
              <ShoppingBag className="w-4 h-4 mr-2" />
              MARKETPLACE
            </Button>
            <Button
              onClick={handleLogout}
              className="rounded-none bg-transparent border border-border text-foreground hover:bg-secondary px-6 py-3 uppercase tracking-[0.1em] text-sm font-bold transition-all"
              data-testid="logout-button"
            >
              <LogOut className="w-4 h-4 mr-2" />
              LOGOUT
            </Button>
          </div>
        </div>
      </header>

      <div className="px-6 md:px-12 lg:px-24 py-12">
        <div className="mb-12">
          <h2 className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-4">
            WELCOME BACK
          </h2>
          <h3 className="text-3xl lg:text-5xl tracking-tight font-bold mb-8">
            {user?.name}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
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

          <div className="bg-background border border-border p-8" data-testid="designs-card">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-5 h-5" />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">MY DESIGNS</p>
            </div>
            <p className="text-4xl font-bold tracking-tight">{products.length}</p>
          </div>

          <div className="bg-background border border-border p-8" data-testid="orders-card">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingBag className="w-5 h-5" />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">MY ORDERS</p>
            </div>
            <p className="text-4xl font-bold tracking-tight">{orders.length}</p>
          </div>
        </div>

        <div className="mb-8 flex justify-between items-center">
          <h3 className="text-xl lg:text-2xl tracking-tight font-medium uppercase">MY DESIGNS</h3>
          <Button
            onClick={() => navigate('/design-studio')}
            className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 uppercase tracking-[0.1em] text-sm font-bold transition-all"
            data-testid="create-design-button"
          >
            <Plus className="w-4 h-4 mr-2" />
            CREATE NEW
          </Button>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-16 border border-border">
            <p className="text-muted-foreground mb-4">You haven't created any designs yet</p>
            <Button
              onClick={() => navigate('/design-studio')}
              className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-4 uppercase tracking-[0.1em] text-sm font-bold transition-all"
            >
              START DESIGNING
            </Button>
          </div>
        ) : (
          <div className="bg-background border border-border overflow-hidden">
            <table className="w-full" data-testid="designs-table">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">CATEGORY</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">PRICE</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">STATUS</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">SOLD</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                    <td className="p-4">{product.category}</td>
                    <td className="p-4">₹{product.sellingPrice}</td>
                    <td className="p-4">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs uppercase tracking-wider ${
                          product.status === 'Completed'
                            ? 'border-green-600 text-green-600'
                            : 'border-yellow-600 text-yellow-600'
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td className="p-4">{product.soldCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-16">
          <h3 className="text-xl lg:text-2xl tracking-tight font-medium uppercase mb-8">MY ORDERS</h3>
          {orders.length === 0 ? (
            <div className="text-center py-16 border border-border">
              <p className="text-muted-foreground">No orders yet</p>
            </div>
          ) : (
            <div className="bg-background border border-border overflow-hidden">
              <table className="w-full" data-testid="orders-table">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">PRODUCT</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">SIZE</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">QTY</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">TOTAL</th>
                    <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                      <td className="p-4">{order.productName}</td>
                      <td className="p-4">{order.size}</td>
                      <td className="p-4">{order.quantity}</td>
                      <td className="p-4">₹{order.totalPrice}</td>
                      <td className="p-4">
                        <span className="rounded-full border border-green-600 text-green-600 px-3 py-1 text-xs uppercase tracking-wider">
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
    </div>
  );
};

export default Dashboard;