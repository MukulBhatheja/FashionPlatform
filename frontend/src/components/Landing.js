import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Palette, ShoppingBag, Wallet, ArrowRight } from 'lucide-react';

export const Landing = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  if (user) {
    if (user.role === 'admin') navigate('/admin');
    else if (user.role === 'manufacturer') navigate('/manufacturer');
    else navigate('/dashboard');
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="px-6 md:px-12 lg:px-24 py-24 md:py-32">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 max-w-7xl mx-auto items-center">
          <div className="md:col-span-7 animate-in">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-6">
              CREATOR-DRIVEN FASHION MARKETPLACE
            </p>
            <h2 className="text-5xl lg:text-7xl tracking-tighter font-black uppercase leading-none mb-8">
              DESIGN.
              <br />
              PUBLISH.
              <br />
              SELL.
            </h2>
            <p className="text-base leading-relaxed text-foreground/80 max-w-lg mb-12">
              The fashion marketplace where creators design clothing and customers discover unique styles.
              Start with &#8377;10,000 in your wallet and begin creating.
            </p>
            <div className="flex gap-4">
              <Button
                onClick={() => navigate('/register')}
                className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-10 py-6 uppercase tracking-[0.1em] text-sm font-bold transition-all hover:-translate-y-1 hover:shadow-xl"
                data-testid="get-started-button"
              >
                GET STARTED
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button
                onClick={() => navigate('/login')}
                className="rounded-none bg-transparent border border-border text-foreground hover:bg-secondary px-10 py-6 uppercase tracking-[0.1em] text-sm font-bold transition-all"
                data-testid="sign-in-landing-button"
              >
                SIGN IN
              </Button>
            </div>
          </div>

          <div className="md:col-span-5 hidden md:block">
            <div className="aspect-[3/4] overflow-hidden">
              <img
                src="https://images.pexels.com/photos/6665063/pexels-photo-6665063.jpeg"
                alt="Fashion Studio"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 md:px-12 lg:px-24 py-24 border-t border-border/40">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="bg-background border border-border p-8 transition-all hover:-translate-y-1 hover:shadow-lg" data-testid="feature-design">
            <Palette className="w-8 h-8 mb-6" strokeWidth={1.5} />
            <h3 className="text-xl tracking-tight font-medium uppercase mb-4">CREATE DESIGNS</h3>
            <p className="text-base leading-relaxed text-foreground/80">
              Use our canvas-based studio to design custom clothing with text, images, and colors.
            </p>
          </div>
          <div className="bg-background border border-border p-8 transition-all hover:-translate-y-1 hover:shadow-lg" data-testid="feature-marketplace">
            <ShoppingBag className="w-8 h-8 mb-6" strokeWidth={1.5} />
            <h3 className="text-xl tracking-tight font-medium uppercase mb-4">BUY DESIGNS</h3>
            <p className="text-base leading-relaxed text-foreground/80">
              Browse and purchase unique clothing designs created by other designers on the platform.
            </p>
          </div>
          <div className="bg-background border border-border p-8 transition-all hover:-translate-y-1 hover:shadow-lg" data-testid="feature-wallet">
            <Wallet className="w-8 h-8 mb-6" strokeWidth={1.5} />
            <h3 className="text-xl tracking-tight font-medium uppercase mb-4">EARN MONEY</h3>
            <p className="text-base leading-relaxed text-foreground/80">
              Get 80% of every sale directly to your wallet. Start with &#8377;10,000 free balance.
            </p>
          </div>
        </div>
      </div>

      <footer className="border-t border-border/40 py-8">
        <div className="px-6 md:px-12 lg:px-24 text-center">
          <p className="text-sm text-muted-foreground">STYLEFORGE &mdash; Fashion Marketplace</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
