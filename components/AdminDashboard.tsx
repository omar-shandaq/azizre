
import React, { useState, useEffect } from 'react';
import { Product, SalesAnalytics } from '../types';
import { mockApi } from '../services/mockDb';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface AdminDashboardProps {
  onClose: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'products' | 'sales'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [analytics, setAnalytics] = useState<SalesAnalytics[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '', price: 0, description: '', stock_quantity: 0, category: 'General', image_url: 'https://picsum.photos/seed/aziz/600/600'
  });

  const loadData = async () => {
    const [p, s] = await Promise.all([mockApi.getProducts(), mockApi.getSalesAnalytics()]);
    setProducts(p);
    setAnalytics(s);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await mockApi.addOrUpdateProduct(newProduct);
    setNewProduct({ name: '', price: 0, description: '', stock_quantity: 0, category: 'General', image_url: 'https://picsum.photos/seed/aziz/600/600' });
    setShowAddForm(false);
    loadData();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this product?')) {
      await mockApi.deleteProduct(id);
      loadData();
    }
  };

  const totalRevenue = analytics.reduce((acc, curr) => acc + curr.revenue, 0);

  const COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#6366F1'];

  return (
    <div className="fixed inset-0 z-[80] bg-slate-100 flex flex-col">
      <nav className="bg-white border-b px-8 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <span className="text-xl font-black text-blue-600">AZIZ <span className="text-slate-900">ADMIN</span></span>
          <div className="h-6 w-px bg-slate-200 mx-4"></div>
          <div className="flex space-x-2">
            <button 
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${activeTab === 'products' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              Inventory
            </button>
            <button 
              onClick={() => setActiveTab('sales')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${activeTab === 'sales' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              Sales Analytics
            </button>
          </div>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-900">
          <i className="fa-solid fa-xmark text-2xl"></i>
        </button>
      </nav>

      <div className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'products' ? (
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900">Product Management</h2>
              <button 
                onClick={() => setShowAddForm(true)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition-all flex items-center space-x-2 shadow-lg shadow-blue-100"
              >
                <i className="fa-solid fa-plus"></i>
                <span>Add New Product</span>
              </button>
            </div>

            {showAddForm && (
              <div className="bg-white p-8 rounded-2xl shadow-sm border mb-8 animate-fade-in">
                <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Product Name</label>
                    <input 
                      required
                      type="text" 
                      value={newProduct.name}
                      onChange={e => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full p-3 bg-slate-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Price ($)</label>
                    <input 
                      required
                      type="number" step="0.01"
                      value={newProduct.price}
                      onChange={e => setNewProduct(prev => ({ ...prev, price: Number(e.target.value) }))}
                      className="w-full p-3 bg-slate-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Initial Stock</label>
                    <input 
                      required
                      type="number"
                      value={newProduct.stock_quantity}
                      onChange={e => setNewProduct(prev => ({ ...prev, stock_quantity: Number(e.target.value) }))}
                      className="w-full p-3 bg-slate-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
                    <textarea 
                      required
                      value={newProduct.description}
                      onChange={e => setNewProduct(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full p-3 bg-slate-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none h-24"
                    />
                  </div>
                  <div className="md:col-span-2 flex justify-end space-x-4">
                    <button 
                      type="button" 
                      onClick={() => setShowAddForm(false)}
                      className="px-6 py-2 text-slate-500 hover:text-slate-700 font-semibold"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="bg-blue-600 text-white px-8 py-2 rounded-xl font-bold shadow-lg shadow-blue-100"
                    >
                      Save Product
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <img src={p.image_url} className="w-10 h-10 rounded-lg object-cover" alt="" />
                          <span className="font-bold text-slate-900">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{p.category}</td>
                      <td className="px-6 py-4 text-sm font-bold">${p.price.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase ${p.stock_quantity > 5 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {p.stock_quantity} Left
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => handleDelete(p.id)}
                          className="text-red-400 hover:text-red-600 transition-colors p-2"
                        >
                          <i className="fa-solid fa-trash-can"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div className="bg-white p-8 rounded-2xl shadow-sm border">
                <span className="text-slate-500 font-medium text-sm">Total Sales Revenue</span>
                <p className="text-4xl font-black text-slate-900 mt-2">${totalRevenue.toLocaleString()}</p>
                <div className="mt-4 flex items-center text-green-600 text-sm font-bold">
                  <i className="fa-solid fa-arrow-trend-up mr-2"></i>
                  <span>+12.5% vs last month</span>
                </div>
              </div>
              <div className="bg-white p-8 rounded-2xl shadow-sm border">
                <span className="text-slate-500 font-medium text-sm">Total Units Sold</span>
                <p className="text-4xl font-black text-slate-900 mt-2">
                  {analytics.reduce((acc, curr) => acc + curr.total_sold, 0)}
                </p>
                <div className="mt-4 text-slate-400 text-sm">Across all product lines</div>
              </div>
              <div className="bg-white p-8 rounded-2xl shadow-sm border">
                <span className="text-slate-500 font-medium text-sm">Unique Products Sold</span>
                <p className="text-4xl font-black text-slate-900 mt-2">{analytics.length}</p>
                <div className="mt-4 text-slate-400 text-sm">Active product movement</div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border mb-8">
              <h3 className="text-xl font-bold mb-8">Revenue by Product</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="product_name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}} 
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} 
                    />
                    <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                      {analytics.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <tr>
                    <th className="px-6 py-4">Product Name</th>
                    <th className="px-6 py-4">Units Sold</th>
                    <th className="px-6 py-4 text-right">Revenue Generated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {analytics.map(item => (
                    <tr key={item.product_id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{item.product_name}</td>
                      <td className="px-6 py-4 text-slate-600">{item.total_sold} units</td>
                      <td className="px-6 py-4 text-right font-black text-blue-600">
                        ${item.revenue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                  {analytics.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-6 py-12 text-center text-slate-400 italic">
                        No sales data available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
