import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Wallet, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const WalletPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [txRes, balRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/transactions`, { withCredentials: true }),
        axios.get(`${BACKEND_URL}/api/wallet/balance`, { withCredentials: true })
      ]);
      setTransactions(txRes.data);
      setBalance(balRes.data.walletBalance);
    } catch (error) {
      console.error('Failed to fetch wallet data', error);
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
          <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-2">WALLET</p>
          <h2 className="text-3xl lg:text-5xl tracking-tight font-bold">TRANSACTIONS</h2>
        </div>

        {/* Balance Card */}
        <div className="bg-primary text-primary-foreground p-8 mb-12 max-w-lg" data-testid="wallet-balance-card">
          <div className="flex items-center gap-2 mb-4">
            <Wallet className="w-5 h-5" strokeWidth={1.5} />
            <p className="text-xs tracking-[0.2em] uppercase font-bold opacity-80">CURRENT BALANCE</p>
          </div>
          <p className="text-5xl font-bold tracking-tight" data-testid="wallet-balance-amount">
            &#8377;{balance.toFixed(2)}
          </p>
        </div>

        {/* Transaction History */}
        <div className="mb-8">
          <h3 className="text-xl tracking-tight font-medium uppercase">HISTORY</h3>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-20 border border-border">
            <p className="text-muted-foreground">No transactions yet</p>
          </div>
        ) : (
          <div className="border border-border overflow-hidden">
            <table className="w-full" data-testid="transactions-table">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">TYPE</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">AMOUNT</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">REASON</th>
                  <th className="text-left p-4 text-xs uppercase tracking-widest font-bold">DATE</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-bold ${
                        tx.type === 'credit' ? 'text-green-600' : 'text-red-500'
                      }`}>
                        {tx.type === 'credit' ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                        {tx.type}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`text-sm font-medium ${tx.type === 'credit' ? 'text-green-600' : 'text-red-500'}`}>
                        {tx.type === 'credit' ? '+' : '-'}&#8377;{tx.amount.toFixed(2)}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-foreground/80">{tx.reason}</td>
                    <td className="p-4 text-xs text-muted-foreground">
                      {new Date(tx.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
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

export default WalletPage;
