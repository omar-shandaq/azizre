
import React from 'react';
import { User, UserRole } from '../types';

interface HeaderProps {
  user: User | null;
  cartCount: number;
  onOpenCart: () => void;
  onLogout: () => void;
  onGoHome: () => void;
  onOpenAdmin: () => void;
  onLoginClick: () => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
}

const Header: React.FC<HeaderProps> = ({ 
  user, cartCount, onOpenCart, onLogout, onGoHome, onOpenAdmin, onLoginClick, 
  searchTerm, onSearchChange, activeCategory, onCategoryChange
}) => {
  const categories = ["All", "Apparel", "Shoes", "Electronics", "Tools"];

  return (
    <div className="sticky top-0 z-50">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Brand Identity */}
            <div className="flex items-center cursor-pointer group" onClick={onGoHome}>
              <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center mr-3 group-hover:rotate-12 transition-transform duration-300">
                <i className="fa-solid fa-bolt text-white text-xl"></i>
              </div>
              <span className="text-2xl font-black text-slate-900 tracking-tight">AZIZ</span>
            </div>

            {/* Premium Search Bar */}
            <div className="flex-1 max-w-lg mx-12 hidden md:block">
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                  <i className="fa-solid fa-magnifying-glass"></i>
                </span>
                <input
                  type="text"
                  className="block w-full pl-11 pr-4 py-3 bg-slate-100 border-transparent rounded-2xl leading-5 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all text-sm font-medium"
                  placeholder="Find your next essential..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
              </div>
            </div>

            {/* Modern Actions */}
            <div className="flex items-center space-x-6">
              {user?.role === UserRole.ADMIN && (
                <button 
                  onClick={onOpenAdmin}
                  className="text-xs font-bold uppercase tracking-widest text-indigo-600 hover:text-indigo-800 transition-colors"
                >
                  Admin
                </button>
              )}

              {user ? (
                <div className="flex items-center space-x-4">
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Connected as</span>
                    <span className="text-xs font-bold text-slate-900 truncate max-w-[120px]">{user.email}</span>
                  </div>
                  <button onClick={onLogout} className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all">
                    <i className="fa-solid fa-power-off"></i>
                  </button>
                </div>
              ) : (
                <button 
                  onClick={onLoginClick}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
                >
                  Login
                </button>
              )}

              <button 
                className="relative w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200"
                onClick={onOpenCart}
              >
                <i className="fa-solid fa-bag-shopping"></i>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-cyan-400 text-slate-900 text-[10px] font-black px-1.5 py-0.5 rounded-full ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Visual Category Sub-nav */}
      <nav className="bg-white border-b border-slate-100 overflow-x-auto scrollbar-hide">
        <div className="max-w-7xl mx-auto px-4 flex justify-center space-x-10 py-3">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => onCategoryChange(cat)}
              className={`relative whitespace-nowrap text-xs font-black uppercase tracking-widest transition-all px-2 py-1 ${
                activeCategory === cat ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-900'
              }`}
            >
              {cat}
              {activeCategory === cat && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 brand-gradient rounded-full"></span>
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Header;
