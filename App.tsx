
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import ProductDetails from './components/ProductDetails';
import Cart from './components/Cart';
import AdminDashboard from './components/AdminDashboard';
import { Product, User, CartItem, UserRole } from './types';
import { mockApi } from './services/mockDb';

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  
  // Auth Flow State
  const [authState, setAuthState] = useState<'login' | 'signup' | 'verify'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    mockApi.getProducts().then(setProducts);
  }, [isAdminOpen]);

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!validateEmail(email)) {
      setAuthError('Please enter a valid boutique email.');
      return;
    }

    if (authState === 'signup') {
      if (password.length < 3) {
        setAuthError('Access key must be at least 3 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
      const result = await mockApi.register(email, password);
      if (result.success) {
        setAuthState('verify');
        // Simulate sending an email
        console.log(`[SIMULATION] Verification code sent to ${email}: 123456`);
      } else {
        setAuthError(result.message);
      }
    } else if (authState === 'login') {
      const result = await mockApi.login(email, password);
      if (result.success && result.user) {
        setUser(result.user);
        setShowLoginModal(false);
        resetAuthForm();
      } else if (result.message === 'VERIFY_REQUIRED') {
        setAuthState('verify');
      } else {
        setAuthError(result.message || 'Access denied.');
      }
    } else if (authState === 'verify') {
      if (verificationCode === '123456') { // Mock verification code
        setIsVerifying(true);
        const result = await mockApi.verifyEmail(email);
        if (result.success && result.user) {
          setUser(result.user);
          setShowLoginModal(false);
          resetAuthForm();
        }
        setIsVerifying(false);
      } else {
        setAuthError('Invalid verification code. Try "123456"');
      }
    }
  };

  const resetAuthForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setVerificationCode('');
    setAuthError('');
    setAuthState('login');
    setIsVerifying(false);
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           p.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, activeCategory]);

  const segmentedData = useMemo(() => {
    if (activeCategory !== 'All' || searchTerm) {
       return [{ title: activeCategory === 'All' ? 'Search Results' : activeCategory, items: filteredProducts }];
    }
    const categories = Array.from(new Set(products.map(p => p.category)));
    return categories.map(cat => ({
      title: cat,
      items: filteredProducts.filter(p => p.category === cat)
    })).filter(section => section.items.length > 0);
  }, [filteredProducts, products, activeCategory, searchTerm]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleCheckout = async (shipping: any) => {
    if (!user) return;
    const result = await mockApi.checkout(user.id, cart);
    if (result.success) {
      alert('Thank you for your order!');
      setCart([]);
      setIsCartOpen(false);
      mockApi.getProducts().then(setProducts);
    } else {
      alert(result.message);
    }
  };

  const renderMainContent = () => {
    if (selectedProduct) {
      return (
        <ProductDetails 
          product={selectedProduct} 
          user={user}
          onAddToCart={addToCart} 
          onClose={() => setSelectedProduct(null)} 
        />
      );
    }

    return (
      <main className="flex-1 w-full bg-[#f8fafc] min-h-screen">
        {activeCategory === 'All' && !searchTerm && (
          <div className="max-w-7xl mx-auto px-4 py-16">
            <div className="relative bg-slate-900 rounded-[4rem] overflow-hidden p-12 sm:p-24 shadow-2xl">
                <div className="absolute top-0 right-0 w-full h-full opacity-30 pointer-events-none">
                    <div className="absolute -top-1/2 -right-1/4 w-[150%] h-[150%] brand-gradient blur-[120px] rounded-full animate-pulse"></div>
                </div>
                
                <div className="relative z-10 max-w-2xl text-center sm:text-left">
                  <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full mb-8 border border-white/5">
                      <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Season Essentials</span>
                  </div>
                  <h1 className="text-6xl sm:text-8xl font-black text-white leading-[0.9] tracking-tighter mb-8 italic uppercase">
                    Future <br/><span className="text-indigo-500">Objects</span>
                  </h1>
                  <p className="text-slate-400 text-lg sm:text-xl font-medium mb-12 max-w-md">
                    Curated essentials for the modern pioneer. Technology meets artistry in our latest boutique collection.
                  </p>
                  <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
                    <button 
                        onClick={() => setActiveCategory('Electronics')}
                        className="bg-white text-slate-900 px-10 py-5 rounded-[2rem] font-black uppercase tracking-widest hover:bg-indigo-500 hover:text-white transition-all shadow-xl shadow-white/5 active:scale-95"
                    >
                        Explore Now
                    </button>
                    <button className="px-10 py-5 rounded-[2rem] border border-white/20 text-white font-black uppercase tracking-widest hover:bg-white/5 transition-all">
                        Lookbook
                    </button>
                  </div>
                </div>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
          {segmentedData.length === 0 ? (
            <div className="text-center py-40 glass rounded-[3rem] border-2 border-dashed border-slate-200">
              <i className="fa-solid fa-cloud-moon text-6xl text-slate-200 mb-6 block"></i>
              <p className="text-slate-500 text-2xl font-black tracking-tight mb-2">Nothing found in the void.</p>
              <p className="text-slate-400 font-medium">Try searching for something else or clear your filters.</p>
              <button 
                onClick={() => {setSearchTerm(''); setActiveCategory('All');}} 
                className="mt-8 px-8 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-indigo-100"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="space-y-32">
              {segmentedData.map(section => (
                <div key={section.title} className="animate-fade-in-up">
                  <div className="flex items-end justify-between mb-12">
                    <div>
                        <div className="flex items-center space-x-4 mb-2">
                             <div className="w-12 h-1 bg-indigo-600 rounded-full"></div>
                             <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Collection</span>
                        </div>
                        <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase italic">
                        {section.title}
                        </h2>
                    </div>
                    {activeCategory === 'All' && (
                        <button 
                            onClick={() => setActiveCategory(section.title)}
                            className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-all"
                        >
                            <i className="fa-solid fa-arrow-right"></i>
                        </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {section.items.map(product => (
                      <ProductCard 
                        key={product.id} 
                        product={product} 
                        onAddToCart={addToCart} 
                        onClick={setSelectedProduct} 
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    );
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      <Header 
        user={user} 
        cartCount={cart.reduce((acc, i) => acc + i.quantity, 0)} 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        activeCategory={activeCategory}
        onCategoryChange={(cat) => {
          setActiveCategory(cat);
          setSelectedProduct(null);
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onLogout={() => setUser(null)}
        onGoHome={() => {
          setSelectedProduct(null);
          setIsAdminOpen(false);
          setSearchTerm('');
          setActiveCategory('All');
        }}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onLoginClick={() => { resetAuthForm(); setShowLoginModal(true); }}
      />

      {renderMainContent()}

      <footer className="bg-slate-900 text-white pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-20 mb-32">
                <div className="col-span-2">
                    <div className="flex items-center mb-8">
                        <div className="w-12 h-12 brand-gradient rounded-2xl flex items-center justify-center mr-4">
                            <i className="fa-solid fa-bolt text-white text-xl"></i>
                        </div>
                        <span className="text-3xl font-black tracking-tight uppercase italic">AZIZ</span>
                    </div>
                    <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-sm mb-12">
                        Crafting digital artifacts for the next generation of lifestyle enthusiasts.
                    </p>
                    <div className="flex space-x-6">
                        <a href="#" className="w-14 h-14 rounded-2xl border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors">
                            <i className="fa-brands fa-instagram text-xl"></i>
                        </a>
                        <a href="#" className="w-14 h-14 rounded-2xl border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors">
                            <i className="fa-brands fa-twitter text-xl"></i>
                        </a>
                        <a href="#" className="w-14 h-14 rounded-2xl border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors">
                            <i className="fa-brands fa-discord text-xl"></i>
                        </a>
                    </div>
                </div>
                
                <div className="grid grid-cols-2 gap-12 col-span-2">
                    <div>
                        <h4 className="font-black text-xs uppercase tracking-[0.2em] text-indigo-500 mb-8">Inventory</h4>
                        <ul className="space-y-4 font-bold text-sm">
                            <li><a href="#" className="text-slate-400 hover:text-white transition-colors">New Releases</a></li>
                            <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Best Sellers</a></li>
                            <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Archive</a></li>
                            <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Gift Cards</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-black text-xs uppercase tracking-[0.2em] text-indigo-500 mb-8">Company</h4>
                        <ul className="space-y-4 font-bold text-sm">
                            <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Manifesto</a></li>
                            <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Care Guide</a></li>
                            <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Sustainability</a></li>
                            <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Press Kit</a></li>
                        </ul>
                    </div>
                </div>
            </div>
            
            <div className="pt-16 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                <p>© 2024 AZIZ GLOBAL BOUTIQUE. ALL RIGHTS RESERVED.</p>
                <div className="flex space-x-12 mt-8 sm:mt-0">
                    <a href="#" className="hover:text-white">Privacy</a>
                    <a href="#" className="hover:text-white">Terms</a>
                    <a href="#" className="hover:text-white">Cookies</a>
                </div>
            </div>
        </div>
      </footer>

      <Cart 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        items={cart} 
        user={user}
        onUpdateQuantity={updateQuantity} 
        onRemove={removeFromCart} 
        onCheckout={handleCheckout} 
      />

      {isAdminOpen && <AdminDashboard onClose={() => setIsAdminOpen(false)} />}

      {/* Modern Email Auth Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[100] bg-slate-900/80 flex items-center justify-center p-4 backdrop-blur-xl">
          <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl w-full max-w-sm animate-zoom-in relative overflow-hidden transition-all duration-500">
            <div className="absolute top-0 right-0 w-32 h-32 brand-gradient blur-[80px] opacity-10"></div>
            
            <div className="text-center mb-10 relative z-10">
                <div className="w-16 h-16 brand-gradient rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-200">
                    <i className={`fa-solid ${authState === 'signup' ? 'fa-user-plus' : authState === 'verify' ? 'fa-envelope-open-text' : 'fa-key'} text-white text-2xl`}></i>
                </div>
                <h2 className="text-3xl font-black tracking-tight text-slate-900 uppercase italic">
                  {authState === 'signup' ? 'Join Us' : authState === 'verify' ? 'Verify' : 'Entry'}
                </h2>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-2">
                  {authState === 'signup' ? 'Start your journey' : authState === 'verify' ? `Code sent to ${email}` : 'Verified Members Only'}
                </p>
            </div>
            
            <form onSubmit={handleAuth} className="space-y-4 relative z-10">
              {authError && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-red-500 text-center animate-shake">
                  {authError}
                </div>
              )}
              
              {authState !== 'verify' ? (
                <>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
                        <i className="fa-solid fa-at"></i>
                    </span>
                    <input 
                      type="email" 
                      value={email}
                      disabled={authState === 'verify'}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-4 rounded-2xl border-none bg-slate-50 focus:ring-2 focus:ring-indigo-600 outline-none font-bold placeholder:text-slate-300 text-sm disabled:opacity-50"
                      placeholder="EMAIL ADDRESS"
                      required
                    />
                  </div>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
                        <i className="fa-solid fa-lock text-xs"></i>
                    </span>
                    <input 
                      type="password" 
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full pl-11 pr-4 py-4 rounded-2xl border-none bg-slate-50 focus:ring-2 focus:ring-indigo-600 outline-none font-bold placeholder:text-slate-300 text-sm"
                      placeholder="PASSWORD"
                      required
                    />
                  </div>

                  {authState === 'signup' && (
                    <div className="animate-fade-in-up relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
                        <i className="fa-solid fa-check-double text-[10px]"></i>
                      </span>
                      <input 
                        type="password" 
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        className="w-full pl-11 pr-4 py-4 rounded-2xl border-none bg-slate-50 focus:ring-2 focus:ring-indigo-600 outline-none font-bold placeholder:text-slate-300 text-sm"
                        placeholder="CONFIRM PASSWORD"
                        required
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="animate-zoom-in">
                  <input 
                    type="text" 
                    maxLength={6}
                    value={verificationCode}
                    onChange={e => setVerificationCode(e.target.value)}
                    className="w-full p-6 rounded-2xl border-none bg-indigo-50 focus:ring-4 focus:ring-indigo-200 outline-none font-black text-center text-3xl tracking-[0.5em] text-indigo-600 placeholder:text-indigo-200"
                    placeholder="000000"
                    required
                  />
                  <p className="text-center text-[9px] font-bold text-slate-400 mt-4 uppercase tracking-widest">
                    Enter the code from your simulation console
                  </p>
                </div>
              )}

              <button 
                type="submit" 
                disabled={isVerifying}
                className="w-full py-4 brand-gradient text-white font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-indigo-200 hover:scale-[1.02] transition-all active:scale-95 mt-4 disabled:opacity-50"
              >
                {authState === 'signup' ? 'Create Account' : authState === 'verify' ? (isVerifying ? 'Authenticating...' : 'Confirm Identity') : 'Secure Entry'}
              </button>
              
              <div className="pt-6 text-center">
                {authState !== 'verify' ? (
                  <button 
                    type="button" 
                    onClick={() => { setAuthState(authState === 'login' ? 'signup' : 'login'); setAuthError(''); }}
                    className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    {authState === 'login' ? 'Join the Boutique' : 'Existing Member? Sign In'}
                  </button>
                ) : (
                  <button 
                    type="button" 
                    onClick={() => setAuthState('signup')}
                    className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    Back to registration
                  </button>
                )}
              </div>

              <button 
                type="button" 
                onClick={() => setShowLoginModal(false)}
                className="w-full py-2 text-slate-300 font-bold text-[10px] uppercase tracking-[0.3em] hover:text-slate-900 transition-colors mt-2"
              >
                Exit
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
