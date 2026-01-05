
import React from 'react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (p: Product) => void;
  onClick: (p: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onClick }) => {
  const isOutOfStock = product.stock_quantity <= 0;

  return (
    <div className="group relative bg-white rounded-[2rem] p-4 transition-all duration-500 hover:shadow-[0_32px_64px_-12px_rgba(79,70,229,0.1)] border border-slate-50 overflow-hidden flex flex-col h-full">
      <div 
        className="relative aspect-square mb-6 rounded-2xl bg-slate-50 flex items-center justify-center cursor-pointer overflow-hidden"
        onClick={() => onClick(product)}
      >
        <img 
          src={product.image_url} 
          alt={product.name}
          className="max-w-[85%] max-h-[85%] object-contain transition-transform duration-700 group-hover:scale-110"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] flex items-center justify-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-900 border-2 border-slate-900 px-3 py-1 rounded-full">Coming Soon</span>
          </div>
        )}
        
        {/* Quick Add Overlay */}
        {!isOutOfStock && (
            <div className="absolute bottom-4 inset-x-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                <button 
                    onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
                    className="w-full py-3 brand-gradient text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-indigo-200"
                >
                    Add to Bag
                </button>
            </div>
        )}
      </div>
      
      <div className="flex-1 px-2 flex flex-col">
        <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{product.category}</span>
            <div className="flex items-center text-[10px] font-bold text-amber-500">
                <i className="fa-solid fa-star mr-1"></i>
                <span>4.8</span>
            </div>
        </div>
        
        <h3 
          className="text-lg font-bold text-slate-900 mb-4 line-clamp-1 cursor-pointer group-hover:text-indigo-600 transition-colors"
          onClick={() => onClick(product)}
        >
          {product.name}
        </h3>

        <div className="mt-auto flex items-end justify-between">
            <div className="flex items-baseline">
                <span className="text-xl font-black text-slate-900">${product.price.toFixed(2)}</span>
            </div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter text-right">
                Next Day<br/>Delivery
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
