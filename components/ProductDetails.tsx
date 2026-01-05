
import React, { useState, useEffect } from 'react';
import { Product, Review, User } from '../types';
import { mockApi } from '../services/mockDb';

interface ProductDetailsProps {
  product: Product;
  user: User | null;
  onAddToCart: (p: Product) => void;
  onClose: () => void;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({ product, user, onAddToCart, onClose }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    mockApi.getReviewsByProductId(product.id).then(setReviews);
    window.scrollTo(0, 0);
  }, [product.id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert('Please login to leave a review.');
    setIsSubmitting(true);
    try {
      // Fixed: Changed username to email to match Review interface
      const review = await mockApi.addReview({
        product_id: product.id,
        user_id: user.id,
        email: user.email,
        rating: newReview.rating,
        comment: newReview.comment
      });
      setReviews(prev => [review, ...prev]);
      setNewReview({ rating: 5, comment: '' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isOutOfStock = product.stock_quantity <= 0;

  return (
    <div className="animate-fade-in bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Modern Nav */}
        <nav className="flex items-center space-x-4 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-12">
          <button onClick={onClose} className="hover:text-indigo-600 transition-colors">Boutique</button>
          <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
          <span className="text-indigo-500">{product.category}</span>
          <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
          <span className="text-slate-900 truncate max-w-[200px]">{product.name}</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-16">
          
          {/* Gallery Style Image */}
          <div className="lg:w-1/2 flex justify-center">
            <div className="relative w-full aspect-square max-w-xl bg-slate-50 rounded-[3rem] p-12 overflow-hidden flex items-center justify-center">
                <img 
                    src={product.image_url} 
                    alt={product.name} 
                    className="max-w-full max-h-full object-contain float drop-shadow-2xl" 
                />
                <div className="absolute top-8 left-8 flex flex-col space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-lg cursor-pointer hover:bg-indigo-50">
                        <i className="fa-regular fa-heart text-slate-400"></i>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-lg cursor-pointer hover:bg-indigo-50">
                        <i className="fa-solid fa-share-nodes text-slate-400"></i>
                    </div>
                </div>
            </div>
          </div>

          {/* Product Info - Column 2 */}
          <div className="lg:w-1/2 space-y-10">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                 <span className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600">{product.category}</span>
                 <div className="h-px flex-1 bg-slate-100"></div>
              </div>
              <h1 className="text-5xl font-black text-slate-900 tracking-tight leading-tight mb-6">
                {product.name}
              </h1>
              <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-2">
                    <div className="flex text-cyan-400 text-xs">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <i key={i} className="fa-solid fa-star"></i>
                        ))}
                    </div>
                    <span className="text-xs font-bold text-slate-400">({reviews.length} Verified Reviews)</span>
                  </div>
                  <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    isOutOfStock ? 'bg-slate-100 text-slate-400' : 'bg-indigo-50 text-indigo-600'
                  }`}>
                    {isOutOfStock ? 'Out of Stock' : 'Limited Supply'}
                  </div>
              </div>
            </div>

            <p className="text-slate-500 leading-relaxed text-lg font-medium">
                {product.description}
            </p>

            {/* Action Card - Modern Buy Box */}
            <div className="bg-slate-900 text-white rounded-[2.5rem] p-10 shadow-2xl shadow-slate-300 relative overflow-hidden group">
                <div className="absolute -top-20 -right-20 w-64 h-64 brand-gradient opacity-20 rounded-full blur-3xl group-hover:opacity-40 transition-opacity duration-700"></div>
                
                <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-8">
                    <div className="text-center sm:text-left">
                        <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1 block">Boutique Exclusive</span>
                        <div className="flex items-baseline justify-center sm:justify-start">
                            <span className="text-4xl font-black">${product.price.toFixed(2)}</span>
                            <span className="ml-3 text-slate-400 text-sm font-medium line-through">${(product.price * 1.2).toFixed(2)}</span>
                        </div>
                    </div>
                    
                    <div className="flex flex-col w-full sm:w-auto space-y-3">
                        <button 
                            disabled={isOutOfStock}
                            onClick={() => onAddToCart(product)}
                            className={`px-12 py-5 rounded-2xl font-black uppercase tracking-widest transition-all ${
                                isOutOfStock 
                                ? 'bg-slate-800 text-slate-600' 
                                : 'brand-gradient hover:scale-105 shadow-xl shadow-indigo-500/20 active:scale-95'
                            }`}
                        >
                            {isOutOfStock ? 'Sold Out' : 'Secure Item'}
                        </button>
                    </div>
                </div>
                
                <div className="mt-8 pt-8 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Shipping</p>
                        <p className="text-xs font-bold">Complimentary</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Authenticity</p>
                        <p className="text-xs font-bold">Guaranteed</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Returns</p>
                        <p className="text-xs font-bold">30 Days</p>
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Aziz Care</p>
                        <p className="text-xs font-bold">Lifetime</p>
                    </div>
                </div>
            </div>
          </div>
        </div>

        {/* Minimalist Reviews */}
        <div className="mt-32">
            <div className="flex items-center justify-between mb-16">
                <h3 className="text-3xl font-black tracking-tight">Community <span className="text-indigo-600">Feedback</span></h3>
                <button className="px-6 py-3 rounded-xl border border-slate-100 font-bold text-sm hover:bg-slate-50 transition-colors">
                    Filter Reviews
                </button>
            </div>

            <div className="grid lg:grid-cols-3 gap-10">
                <div className="lg:col-span-1 space-y-10">
                    <div className="bg-slate-50 p-10 rounded-[2rem]">
                        <h4 className="text-xl font-bold mb-6">Experience Score</h4>
                        <div className="flex items-end space-x-4 mb-8">
                            <span className="text-6xl font-black">4.9</span>
                            <div className="flex flex-col pb-2">
                                <div className="flex text-amber-400 mb-1">
                                    <i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i>
                                </div>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Global Avg.</span>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {[5, 4, 3, 2, 1].map(star => (
                                <div key={star} className="flex items-center space-x-4">
                                    <span className="text-[10px] font-black text-slate-400 w-4">{star}</span>
                                    <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: star === 5 ? '92%' : star === 4 ? '15%' : '2%' }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <form onSubmit={handleSubmitReview} className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-sm">
                        <h4 className="font-bold text-lg mb-6">Add yours</h4>
                        <div className="space-y-6">
                            <textarea 
                                required
                                value={newReview.comment}
                                onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                                className="w-full p-5 rounded-2xl border-none bg-slate-50 focus:ring-2 focus:ring-indigo-600 outline-none text-sm min-h-[120px]"
                                placeholder="Your thoughts on this piece..."
                            />
                            <button 
                                disabled={isSubmitting}
                                className="w-full py-4 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-600 transition-all active:scale-95"
                            >
                                Submit Experience
                            </button>
                        </div>
                    </form>
                </div>

                <div className="lg:col-span-2 space-y-8">
                    {reviews.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-100 rounded-[3rem] p-20">
                            <i className="fa-solid fa-quote-left text-5xl mb-6 opacity-20"></i>
                            <p className="text-xl font-bold italic tracking-tight">Quiet so far...</p>
                        </div>
                    ) : (
                        reviews.map(review => (
                            <div key={review.id} className="p-10 bg-white rounded-[2.5rem] border border-slate-50 hover:shadow-xl hover:shadow-slate-100 transition-all duration-500">
                                <div className="flex justify-between items-center mb-6">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 rounded-2xl brand-gradient flex items-center justify-center font-black text-white uppercase text-lg">
                                            {/* Fixed: Changed username to email */}
                                            {review.email.charAt(0)}
                                        </div>
                                        <div>
                                            {/* Fixed: Changed username to email */}
                                            <p className="font-black text-slate-900">{review.email}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Verified Collector</p>
                                        </div>
                                    </div>
                                    <div className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">
                                        {new Date(review.date).toLocaleDateString()}
                                    </div>
                                </div>
                                <p className="text-slate-600 leading-relaxed text-lg font-medium italic">"{review.comment}"</p>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
