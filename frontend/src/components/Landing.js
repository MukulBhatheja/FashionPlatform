import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Palette, ShoppingBag, Wallet } from 'lucide-react';

export const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40 py-4">
        <div className="px-6 md:px-12 lg:px-24 flex justify-between items-center">
          <h1 className="text-xl tracking-tighter font-bold uppercase">STYLEFORGE</h1>
          <div className="flex gap-4">
            <Button
              onClick={() => navigate('/login')}
              className="rounded-none bg-transparent border border-border text-foreground hover:bg-secondary px-6 py-3 uppercase tracking-[0.1em] text-sm font-bold transition-all"
              data-testid="login-nav-button"
            >
              SIGN IN
            </Button>
            <Button
              onClick={() => navigate('/register')}
              className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 uppercase tracking-[0.1em] text-sm font-bold transition-all"
              data-testid="register-nav-button"
            >
              REGISTER
            </Button>
          </div>
        </div>
      </header>

      <div className="px-6 md:px-12 lg:px-24 py-24 md:py-32">
        <div className="max-w-5xl mx-auto text-center mb-24">
          <h2 className="text-5xl lg:text-7xl tracking-tighter font-black uppercase leading-none mb-8">
            DESIGN.
            <br />
            PUBLISH.
            <br />
            SELL.
          </h2>
          <p className="text-base leading-relaxed text-foreground/80 max-w-2xl mx-auto mb-12">
            The fashion marketplace where creators design clothing and customers discover unique styles.
            Start with ₹10,000 in your wallet.
          </p>
          <Button
            onClick={() => navigate('/register')}
            className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-12 py-6 uppercase tracking-[0.1em] text-sm font-bold transition-all hover:-translate-y-1 hover:shadow-xl"
            data-testid="get-started-button"
          >
            GET STARTED
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="bg-background border border-border p-8" data-testid="feature-design">
            <div className="mb-6">
              <Palette className="w-8 h-8" />
            </div>
            <h3 className="text-xl lg:text-2xl tracking-tight font-medium uppercase mb-4">
              CREATE DESIGNS
            </h3>
            <p className="text-base leading-relaxed text-foreground/80">
              Use our canvas-based studio to design custom clothing with text, images, and colors.
            </p>
          </div>

          <div className="bg-background border border-border p-8" data-testid="feature-marketplace">
            <div className="mb-6">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="text-xl lg:text-2xl tracking-tight font-medium uppercase mb-4">
              BUY DESIGNS
            </h3>
            <p className="text-base leading-relaxed text-foreground/80">
              Browse and purchase unique clothing designs created by other designers.
            </p>
          </div>

          <div className="bg-background border border-border p-8" data-testid="feature-wallet">
            <div className="mb-6">
              <Wallet className="w-8 h-8" />
            </div>
            <h3 className="text-xl lg:text-2xl tracking-tight font-medium uppercase mb-4">
              EARN MONEY
            </h3>
            <p className="text-base leading-relaxed text-foreground/80">
              Get 80% of every sale. Start with ₹10,000 free wallet balance.
            </p>
          </div>
        </div>
      </div>

      <footer className="border-t border-border/40 py-8 mt-32">
        <div className="px-6 md:px-12 lg:px-24 text-center">
          <p className="text-sm text-muted-foreground">
            © 2025 STYLEFORGE. Fashion Marketplace.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;