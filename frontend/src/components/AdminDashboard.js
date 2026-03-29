import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Users, Package, ShoppingBag, Wallet } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('users');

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
          <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-2">ADMIN</p>
          <h2 className="text-3xl lg:text-5xl tracking-tight font-bold">PLATFORM OVERVIEW</h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-primary text-primary-foreground p-8" data-testid="admin-wallet-card">
            <div className="flex items-center gap-2 mb-4">
              <Wallet className="w-5 h-5" strokeWidth={1.5} />
              <p className="text-xs tracking-[0.2em] uppercase font-bold opacity-80">PLATFORM REVENUE</p>
            </div>
            <p className="text-3xl font-bold tracking-tight" data-testid="admin-wallet-balance">
              &#8377;{user?.walletBalance?.toFixed(2) || '0.00'}
            </p>
          </div>
          <div className="border border-border p-8" data-testid="admin-users-card">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5" strokeWidth={1.5} />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">USERS</p>
            </div>
            <p className="text-3xl font-bold tracking-tight">{users.length}</p>
          </div>
          <div className="border border-border p-8" data-testid="admin-products-card">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-5 h-5" strokeWidth={1.5} />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">PRODUCTS</p>
            </div>
            <p className="text-3xl font-bold tracking-tight">{products.length}</p>
          </div>
          <div className="border border-border p-8" data-testid="admin-orders-card">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
              <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground">ORDERS</p>
            </div>
            <p className="text-3xl font-bold tracking-tight">{orders.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0 mb-8 border-b border-border">
          {['users', 'products', 'orders'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-6 py-3 text-xs uppercase tracking-widest font-bold transition-colors ${
                tab === t ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
              data-testid={`admin-tab-${t}`}
            >
              {t} ({t === 'users' ? users.length : t === 'products' ? products.length : orders.length})
            </button>
          ))}
        </div>

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="border border-border overflow-hidden">
            <table className="w-full" data-testid="admin-users-table">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">NAME</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">EMAIL</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">ROLE</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">WALLET</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id || u.email} className="border-b border-border hover:bg-secondary/30 transition-colors">
                    <td className="p-4 text-sm">{u.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{u.email}</td>
                    <td className="p-4">
                      <span className="inline-block border border-border px-3 py-1 text-xs uppercase tracking-wider">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-sm">&#8377;{u.walletBalance?.toFixed(2) || '0.00'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Products Tab */}
        {tab === 'products' && (
          <div className="border border-border overflow-hidden">
            <table className="w-full" data-testid="admin-products-table">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">DESIGNER</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">CATEGORY</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">PRICE</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">STATUS</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">SOLD</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                    <td className="p-4 text-sm">{p.designerName}</td>
                    <td className="p-4 text-sm">{p.category}</td>
                    <td className="p-4 text-sm">&#8377;{p.sellingPrice}</td>
                    <td className="p-4">
                      <span className={`inline-block border px-3 py-1 text-xs uppercase tracking-wider ${
                        p.status === 'Completed' ? 'border-green-600 text-green-600' : 'border-yellow-600 text-yellow-600'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm">{p.soldCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Orders Tab */}
        {tab === 'orders' && (
          <div className="border border-border overflow-hidden">
            <table className="w-full" data-testid="admin-orders-table">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">CUSTOMER</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">PRODUCT</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">SIZE</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">QTY</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">TOTAL</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                    <td className="p-4 text-sm">{o.userName}</td>
                    <td className="p-4 text-sm">{o.productName}</td>
                    <td className="p-4 text-sm">{o.size}</td>
                    <td className="p-4 text-sm">{o.quantity}</td>
                    <td className="p-4 text-sm">&#8377;{o.totalPrice}</td>
                    <td className="p-4">
                      <span className="inline-block border border-green-600 text-green-600 px-3 py-1 text-xs uppercase tracking-wider">
                        {o.status}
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

export default AdminDashboard;
