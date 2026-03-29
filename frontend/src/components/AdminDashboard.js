import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from './ui/button';
import { LogOut, Users, Package, ShoppingBag, Wallet } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [usersRes, productsRes, ordersRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/admin/users`, { withCredentials: true }),
        axios.get(`${BACKEND_URL}/api/products`, { withCredentials: true }),
        axios.get(`${BACKEND_URL}/api/orders`, { withCredentials: true })
      ]);
      setUsers(usersRes.data);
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
            ADMIN DASHBOARD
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
            PLATFORM OVERVIEW
          </h2>
          <h3 className="text-3xl lg:text-5xl tracking-tight font-bold mb-8">
            {user?.name}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-primary text-primary-foreground border-none p-8" data-testid="wallet-card">
            <div className="flex items-center gap-2 mb-4">
              <Wallet className="w-5 h-5" />
              <p className="text-xs tracking-[0.2em] uppercase font-bold">WALLET</p>
            </div>
            <p className="text-3xl font-bold tracking-tight" data-testid="wallet-balance">
              ₹{user?.walletBalance?.toFixed(2) || '0.00'}
            </p>
          </div>

          <div className="bg-background border border-border p-8" data-testid="users-card">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5" />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">USERS</p>
            </div>
            <p className="text-3xl font-bold tracking-tight">{users.length}</p>
          </div>

          <div className="bg-background border border-border p-8" data-testid="products-card">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-5 h-5" />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">PRODUCTS</p>
            </div>
            <p className="text-3xl font-bold tracking-tight">{products.length}</p>
          </div>

          <div className="bg-background border border-border p-8" data-testid="orders-card">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingBag className="w-5 h-5" />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">ORDERS</p>
            </div>
            <p className="text-3xl font-bold tracking-tight">{orders.length}</p>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xl lg:text-2xl tracking-tight font-medium uppercase">ALL USERS</h3>
        </div>

        <div className="bg-background border border-border overflow-hidden mb-16">
          <table className="w-full" data-testid="users-table">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">NAME</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">EMAIL</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">ROLE</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">WALLET</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, idx) => (
                <tr key={idx} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <td className="p-4">{u.name}</td>
                  <td className="p-4">{u.email}</td>
                  <td className="p-4">
                    <span className="rounded-full border border-border px-3 py-1 text-xs uppercase tracking-wider">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">₹{u.walletBalance?.toFixed(2) || '0.00'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mb-8">
          <h3 className="text-xl lg:text-2xl tracking-tight font-medium uppercase">ALL PRODUCTS</h3>
        </div>

        <div className="bg-background border border-border overflow-hidden mb-16">
          <table className="w-full" data-testid="products-table">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">DESIGNER</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">CATEGORY</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">PRICE</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">STATUS</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">SOLD</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <td className="p-4">{p.designerName}</td>
                  <td className="p-4">{p.category}</td>
                  <td className="p-4">₹{p.sellingPrice}</td>
                  <td className="p-4">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs uppercase tracking-wider ${
                        p.status === 'Completed'
                          ? 'border-green-600 text-green-600'
                          : 'border-yellow-600 text-yellow-600'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4">{p.soldCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mb-8">
          <h3 className="text-xl lg:text-2xl tracking-tight font-medium uppercase">ALL ORDERS</h3>
        </div>

        <div className="bg-background border border-border overflow-hidden">
          <table className="w-full" data-testid="orders-table">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">CUSTOMER</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">PRODUCT</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">SIZE</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">QTY</th>
                <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <td className="p-4">{o.userName}</td>
                  <td className="p-4">{o.productName}</td>
                  <td className="p-4">{o.size}</td>
                  <td className="p-4">{o.quantity}</td>
                  <td className="p-4">₹{o.totalPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;