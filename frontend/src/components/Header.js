import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { LogOut, Palette, ShoppingBag, LayoutDashboard, Wallet, Factory, Shield } from 'lucide-react';

export const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  if (!user) {
    return (
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/40 py-4">
        <div className="px-6 md:px-12 lg:px-24 flex justify-between items-center">
          <button onClick={() => navigate('/')} className="text-xl tracking-tighter font-bold uppercase hover:opacity-70 transition-opacity" data-testid="logo-button">
            STYLEFORGE
          </button>
          <div className="flex gap-3">
            <Button onClick={() => navigate('/login')} className="rounded-none bg-transparent border border-border text-foreground hover:bg-secondary px-6 py-3 uppercase tracking-[0.1em] text-xs font-bold transition-all" data-testid="login-nav-button">
              SIGN IN
            </Button>
            <Button onClick={() => navigate('/register')} className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 uppercase tracking-[0.1em] text-xs font-bold transition-all" data-testid="register-nav-button">
              REGISTER
            </Button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/40 py-3">
      <div className="px-6 md:px-12 lg:px-24 flex justify-between items-center">
        <button onClick={() => navigate(user.role === 'admin' ? '/admin' : user.role === 'manufacturer' ? '/manufacturer' : '/dashboard')} className="text-xl tracking-tighter font-bold uppercase hover:opacity-70 transition-opacity" data-testid="logo-button">
          STYLEFORGE
        </button>

        <nav className="hidden md:flex items-center gap-1">
          {user.role === 'user' && (
            <>
              <Button
                variant="ghost"
                onClick={() => navigate('/dashboard')}
                className={`rounded-none uppercase tracking-[0.1em] text-xs font-bold ${isActive('/dashboard') ? 'bg-secondary' : ''}`}
                data-testid="nav-dashboard"
              >
                <LayoutDashboard className="w-4 h-4 mr-1.5" />
                DASHBOARD
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate('/design-studio')}
                className={`rounded-none uppercase tracking-[0.1em] text-xs font-bold ${isActive('/design-studio') ? 'bg-secondary' : ''}`}
                data-testid="nav-design-studio"
              >
                <Palette className="w-4 h-4 mr-1.5" />
                DESIGN
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate('/marketplace')}
                className={`rounded-none uppercase tracking-[0.1em] text-xs font-bold ${isActive('/marketplace') ? 'bg-secondary' : ''}`}
                data-testid="nav-marketplace"
              >
                <ShoppingBag className="w-4 h-4 mr-1.5" />
                SHOP
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate('/wallet')}
                className={`rounded-none uppercase tracking-[0.1em] text-xs font-bold ${isActive('/wallet') ? 'bg-secondary' : ''}`}
                data-testid="nav-wallet"
              >
                <Wallet className="w-4 h-4 mr-1.5" />
                WALLET
              </Button>
            </>
          )}
          {user.role === 'manufacturer' && (
            <Button
              variant="ghost"
              onClick={() => navigate('/manufacturer')}
              className={`rounded-none uppercase tracking-[0.1em] text-xs font-bold ${isActive('/manufacturer') ? 'bg-secondary' : ''}`}
              data-testid="nav-manufacturer"
            >
              <Factory className="w-4 h-4 mr-1.5" />
              PRODUCTION
            </Button>
          )}
          {user.role === 'admin' && (
            <Button
              variant="ghost"
              onClick={() => navigate('/admin')}
              className={`rounded-none uppercase tracking-[0.1em] text-xs font-bold ${isActive('/admin') ? 'bg-secondary' : ''}`}
              data-testid="nav-admin"
            >
              <Shield className="w-4 h-4 mr-1.5" />
              ADMIN
            </Button>
          )}
        </nav>

        <div className="flex items-center gap-4">
          {user.role === 'user' && (
            <span className="text-xs tracking-[0.1em] uppercase font-bold text-muted-foreground hidden md:block" data-testid="header-wallet-balance">
              <Wallet className="w-3.5 h-3.5 inline mr-1" />
              {user.walletBalance?.toFixed(0) || '0'}
            </span>
          )}
          <Button onClick={handleLogout} variant="ghost" className="rounded-none uppercase tracking-[0.1em] text-xs font-bold" data-testid="logout-button">
            <LogOut className="w-4 h-4 mr-1.5" />
            LOGOUT
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
