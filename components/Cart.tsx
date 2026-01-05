
import React, { useState } from 'react';
import { CartItem, Product, User } from '../types';

interface CartProps {
  items: CartItem[];
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateQuantity: (productId: number, delta: number) => void;
  onRemove: (productId: number) => void;
  onCheckout: (shippingInfo: any) => Promise<void>;
}

type PaymentMethod = 'card' | 'paypal' | 'cod';

const Cart: React.FC<CartProps> = ({ items, user, isOpen, onClose, onUpdateQuantity, onRemove, onCheckout }) => {
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [shipping, setShipping] = useState({ address: '', city: '', zip: '' });
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '' });

  const total = items.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const handleProcessCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert('Please login to checkout.');
    setLoading(true);
    try {
      // Pass along payment method and details in a real app
      await onCheckout({ ...shipping, paymentMethod, cardDetails });
      setStep('cart');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase italic">
              {step === 'cart' ? 'Your Bag' : 'Checkout'}
            </h2>
            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-1">
              {step === 'cart' ? `${items.length} Unique Artifacts` : 'Secure Transaction'}
            </p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-slate-50 flex items-center justify-center text-slate-400 transition-colors">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 scrollbar-hide">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-300 space-y-6">
              <div className="w-20 h-20 rounded-[2rem] bg-slate-50 flex items-center justify-center">
                <i className="fa-solid fa-bag-shopping text-4xl opacity-20"></i>
              </div>
              <p className="font-bold text-lg text-slate-400">Your bag is empty</p>
              <button 
                onClick={onClose}
                className="px-8 py-3 brand-gradient text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 active:scale-95 transition-all"
              >
                Start Exploring
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-8">
              {items.map(item => (
                <div key={item.product.id} className="flex space-x-5 group">
                  <div className="w-24 h-24 rounded-3xl bg-slate-50 flex items-center justify-center overflow-hidden p-3 transition-transform group-hover:scale-105">
                    <img src={item.product.image_url} className="max-w-full max-h-full object-contain" alt="" />
                  </div>
                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between">
                        <h4 className="font-bold text-slate-900 leading-tight mb-1">{item.product.name}</h4>
                        <span className="font-black text-slate-900 ml-4">${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-3">{item.product.category}</p>
                    
                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center space-x-1 bg-slate-50 rounded-xl p-1 border border-slate-100">
                        <button 
                          onClick={() => onUpdateQuantity(item.product.id, -1)}
                          className="w-8 h-8 rounded-lg hover:bg-white hover:text-indigo-600 transition-all flex items-center justify-center"
                        >
                          <i className="fa-solid fa-minus text-[10px]"></i>
                        </button>
                        <span className="w-8 text-center font-black text-xs">{item.quantity}</span>
                        <button 
                          onClick={() => onUpdateQuantity(item.product.id, 1)}
                          className="w-8 h-8 rounded-lg hover:bg-white hover:text-indigo-600 transition-all flex items-center justify-center"
                        >
                          <i className="fa-solid fa-plus text-[10px]"></i>
                        </button>
                      </div>
                      <button 
                        onClick={() => onRemove(item.product.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <i className="fa-regular fa-trash-can"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleProcessCheckout} className="space-y-8">
              {/* Shipping Header */}
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600 mb-6 flex items-center">
                    <span className="w-8 h-px bg-indigo-100 mr-3"></span>
                    Delivery Address
                </h3>
                <div className="space-y-4">
                    <input 
                    required
                    type="text" 
                    value={shipping.address}
                    onChange={(e) => setShipping(prev => ({ ...prev, address: e.target.value }))}
                    className="w-full p-4 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-bold text-sm"
                    placeholder="Full Address"
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <input 
                        required
                        type="text" 
                        value={shipping.city}
                        onChange={(e) => setShipping(prev => ({ ...prev, city: e.target.value }))}
                        className="w-full p-4 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-bold text-sm"
                        placeholder="City"
                        />
                        <input 
                        required
                        type="text" 
                        value={shipping.zip}
                        onChange={(e) => setShipping(prev => ({ ...prev, zip: e.target.value }))}
                        className="w-full p-4 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-600 outline-none transition-all font-bold text-sm"
                        placeholder="ZIP Code"
                        />
                    </div>
                </div>
              </div>

              {/* Payment Selection */}
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600 mb-6 flex items-center">
                    <span className="w-8 h-px bg-indigo-100 mr-3"></span>
                    Payment Method
                </h3>
                
                <div className="grid grid-cols-3 gap-3 mb-8">
                    <button 
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${paymentMethod === 'card' ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}
                    >
                        <i className="fa-brands fa-cc-visa text-2xl mb-2"></i>
                        <span className="text-[10px] font-black uppercase tracking-widest">Visa</span>
                    </button>
                    <button 
                        type="button"
                        onClick={() => setPaymentMethod('paypal')}
                        className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${paymentMethod === 'paypal' ? 'border-[#0070ba] bg-blue-50 text-[#0070ba]' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}
                    >
                        <i className="fa-brands fa-paypal text-2xl mb-2"></i>
                        <span className="text-[10px] font-black uppercase tracking-widest">PayPal</span>
                    </button>
                    <button 
                        type="button"
                        onClick={() => setPaymentMethod('cod')}
                        className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${paymentMethod === 'cod' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'}`}
                    >
                        <i className="fa-solid fa-hand-holding-dollar text-2xl mb-2"></i>
                        <span className="text-[10px] font-black uppercase tracking-widest">COD</span>
                    </button>
                </div>

                {/* Conditional Payment Views */}
                {paymentMethod === 'card' && (
                    <div className="bg-slate-900 p-6 rounded-[2rem] text-white shadow-2xl space-y-4 animate-fade-in relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 brand-gradient opacity-20 blur-3xl pointer-events-none"></div>
                        <div className="flex justify-between items-center mb-4">
                            <i className="fa-solid fa-microchip text-3xl text-yellow-500"></i>
                            <i className="fa-brands fa-cc-visa text-3xl text-white"></i>
                        </div>
                        <input 
                            required
                            type="text" 
                            className="w-full bg-white/5 border-none focus:ring-0 text-xl font-bold tracking-[0.2em] p-0 placeholder:text-white/20"
                            placeholder="CARD NUMBER"
                            value={cardDetails.number}
                            onChange={e => setCardDetails(prev => ({...prev, number: e.target.value}))}
                        />
                        <div className="flex justify-between gap-4">
                            <input 
                                required
                                type="text" 
                                className="w-1/2 bg-white/5 border-none focus:ring-0 text-xs font-bold p-0 placeholder:text-white/20 uppercase"
                                placeholder="EXPIRY"
                                value={cardDetails.expiry}
                                onChange={e => setCardDetails(prev => ({...prev, expiry: e.target.value}))}
                            />
                            <input 
                                required
                                type="text" 
                                className="w-1/4 bg-white/5 border-none focus:ring-0 text-xs font-bold p-0 text-right placeholder:text-white/20 uppercase"
                                placeholder="CVV"
                                value={cardDetails.cvv}
                                onChange={e => setCardDetails(prev => ({...prev, cvv: e.target.value}))}
                            />
                        </div>
                    </div>
                )}

                {paymentMethod === 'paypal' && (
                    <div className="bg-[#fcfcfc] border-2 border-[#0070ba]/20 p-8 rounded-[2rem] text-center animate-fade-in">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i className="fa-brands fa-paypal text-[#0070ba] text-3xl"></i>
                        </div>
                        <p className="text-sm font-bold text-slate-900 mb-2">PayPal Checkout</p>
                        <p className="text-xs text-slate-400 font-medium">You will be redirected to PayPal to complete your secure payment.</p>
                    </div>
                )}

                {paymentMethod === 'cod' && (
                    <div className="bg-slate-50 border-2 border-slate-200 border-dashed p-8 rounded-[2rem] text-center animate-fade-in">
                         <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                            <i className="fa-solid fa-truck text-slate-900 text-2xl"></i>
                        </div>
                        <p className="text-sm font-bold text-slate-900 mb-2">Pay on Delivery</p>
                        <p className="text-xs text-slate-400 font-medium">Simple and secure. Hand over the payment when your artifacts arrive.</p>
                    </div>
                )}
              </div>
            </form>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-8 bg-white border-t border-slate-50">
            <div className="flex justify-between items-center mb-8">
              <div>
                <span className="text-xs font-black uppercase tracking-widest text-slate-400 block mb-1">Total Valuation</span>
                <span className="text-3xl font-black text-slate-900 tracking-tighter">${total.toFixed(2)}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 block mb-1">Shipping</span>
                <span className="text-xs font-bold text-slate-900">Complimentary</span>
              </div>
            </div>
            
            {step === 'cart' ? (
              <button 
                onClick={() => user ? setStep('checkout') : alert('Identify yourself (Login) to proceed.')}
                className="w-full py-5 brand-gradient text-white rounded-[2rem] font-black uppercase tracking-widest hover:scale-[1.02] shadow-2xl shadow-indigo-200 transition-all flex items-center justify-center space-x-3 active:scale-95"
              >
                <span>Continue to Checkout</span>
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            ) : (
              <div className="grid grid-cols-5 gap-4">
                <button 
                  onClick={() => setStep('cart')}
                  className="col-span-1 h-16 rounded-[1.5rem] border-2 border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-all"
                >
                  <i className="fa-solid fa-arrow-left"></i>
                </button>
                <button 
                  form="checkout-form"
                  disabled={loading}
                  className="col-span-4 h-16 brand-gradient text-white rounded-[1.5rem] font-black uppercase tracking-widest hover:scale-[1.02] shadow-2xl shadow-indigo-200 transition-all disabled:opacity-50 active:scale-95"
                >
                  {loading ? (
                    <i className="fa-solid fa-spinner animate-spin"></i>
                  ) : (
                    paymentMethod === 'paypal' ? 'Pay with PayPal' : 'Secure Finalization'
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
