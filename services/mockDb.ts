
import { Product, User, Review, Order, OrderItem, UserRole, SalesAnalytics, CartItem } from '../types';

const STORAGE_KEY = 'aziz_store_db';

const INITIAL_PRODUCTS: Product[] = [
  { id: 1, name: "Aziz Pro Headphones", description: "Studio-grade noise cancellation with spatial audio support.", price: 299.99, stock_quantity: 15, category: "Electronics", image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80" },
  { id: 2, name: "Smart Watch Elite", description: "Health tracking, GPS, and 7-day battery life.", price: 199.50, stock_quantity: 8, category: "Electronics", image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80" },
  { id: 7, name: "Heritage Cotton Tee", description: "100% organic cotton, tailored fit, pre-shrunk.", price: 35.00, stock_quantity: 50, category: "Apparel", image_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80" },
  { id: 8, name: "Urban Tech Hoodie", description: "Water-resistant fabric with hidden security pockets.", price: 85.00, stock_quantity: 20, category: "Apparel", image_url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80" },
  { id: 9, name: "Cloud-Walk Sneakers", description: "Feather-light running shoes with responsive cushioning.", price: 120.00, stock_quantity: 15, category: "Shoes", image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80" },
  { id: 10, name: "Classic Leather Boots", description: "Full-grain leather, Goodyear welted for durability.", price: 210.00, stock_quantity: 5, category: "Shoes", image_url: "https://images.unsplash.com/photo-1520639889410-1dfbc1b3f1f9?auto=format&fit=crop&w=600&q=80" },
  { id: 11, name: "Multi-Tool 18-in-1", description: "Precision engineered stainless steel tool for any task.", price: 55.00, stock_quantity: 30, category: "Tools", image_url: "https://images.unsplash.com/photo-1530124566582-a618bc2615ad?auto=format&fit=crop&w=600&q=80" },
  { id: 12, name: "Compact Laser Measure", description: "Highly accurate digital measurement tool for professionals.", price: 79.99, stock_quantity: 12, category: "Tools", image_url: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80" }
];

const INITIAL_USERS: User[] = [
  { id: 1, email: 'admin@aziz.com', password: '123', role: UserRole.ADMIN, emailVerified: true },
  { id: 2, email: 'customer@test.com', password: '123', role: UserRole.CUSTOMER, emailVerified: true }
];

interface DB {
  products: Product[];
  users: User[];
  reviews: Review[];
  orders: Order[];
}

const getDB = (): DB => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    const initialDB: DB = {
      products: INITIAL_PRODUCTS,
      users: INITIAL_USERS,
      reviews: [],
      orders: []
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialDB));
    return initialDB;
  }
  return JSON.parse(data);
};

const saveDB = (db: DB) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

export const mockApi = {
  getProducts: async (): Promise<Product[]> => {
    return getDB().products;
  },
  addOrUpdateProduct: async (product: Partial<Product>): Promise<Product> => {
    const db = getDB();
    let updatedProduct: Product;
    if (product.id) {
      db.products = db.products.map(p => p.id === product.id ? { ...p, ...product } as Product : p);
      updatedProduct = db.products.find(p => p.id === product.id)!;
    } else {
      const newId = Math.max(...db.products.map(p => p.id), 0) + 1;
      updatedProduct = { ...product, id: newId } as Product;
      db.products.push(updatedProduct);
    }
    saveDB(db);
    return updatedProduct;
  },
  deleteProduct: async (id: number): Promise<void> => {
    const db = getDB();
    db.products = db.products.filter(p => p.id !== id);
    saveDB(db);
  },
  getReviewsByProductId: async (productId: number): Promise<Review[]> => {
    return getDB().reviews.filter(r => r.product_id === productId);
  },
  addReview: async (review: Omit<Review, 'id' | 'date'>): Promise<Review> => {
    const db = getDB();
    const newReview: Review = {
      ...review,
      id: Date.now(),
      date: new Date().toISOString()
    };
    db.reviews.push(newReview);
    saveDB(db);
    return newReview;
  },
  checkout: async (userId: number, items: CartItem[]): Promise<{ success: boolean; message: string; order?: Order }> => {
    const db = getDB();
    for (const item of items) {
      const product = db.products.find(p => p.id === item.product.id);
      if (!product || product.stock_quantity < item.quantity) {
        return { success: false, message: `Out of Stock: ${product?.name || 'Unknown item'}` };
      }
    }
    const total_price = items.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const orderId = Date.now();
    const orderItems: OrderItem[] = items.map((item, idx) => ({
      id: orderId + idx,
      order_id: orderId,
      product_id: item.product.id,
      product_name: item.product.name,
      quantity: item.quantity,
      price_at_purchase: item.product.price
    }));
    const newOrder: Order = {
      id: orderId,
      user_id: userId,
      total_price,
      order_date: new Date().toISOString(),
      items: orderItems
    };
    db.orders.push(newOrder);
    items.forEach(item => {
      const product = db.products.find(p => p.id === item.product.id);
      if (product) {
        product.stock_quantity -= item.quantity;
      }
    });
    saveDB(db);
    return { success: true, message: 'Purchase successful!', order: newOrder };
  },
  getSalesAnalytics: async (): Promise<SalesAnalytics[]> => {
    const db = getDB();
    const analyticsMap = new Map<number, SalesAnalytics>();
    db.orders.forEach(order => {
      order.items.forEach(item => {
        const existing = analyticsMap.get(item.product_id);
        if (existing) {
          existing.total_sold += item.quantity;
          existing.revenue += item.quantity * item.price_at_purchase;
        } else {
          analyticsMap.set(item.product_id, {
            product_id: item.product_id,
            product_name: item.product_name,
            total_sold: item.quantity,
            revenue: item.quantity * item.price_at_purchase
          });
        }
      });
    });
    return Array.from(analyticsMap.values());
  },
  login: async (email: string, password?: string): Promise<{ success: boolean; user?: User; message?: string }> => {
    const db = getDB();
    const user = db.users.find(u => 
      u.email.toLowerCase() === email.toLowerCase() && 
      u.password === password
    );
    if (!user) return { success: false, message: 'Invalid email or access key.' };
    if (!user.emailVerified) return { success: false, message: 'VERIFY_REQUIRED' };
    
    const { password: _, ...userSession } = user;
    return { success: true, user: userSession as User };
  },
  register: async (email: string, password?: string): Promise<{ success: boolean; message: string; user?: User }> => {
    const db = getDB();
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return { success: false, message: 'Email is already part of our archive.' };
    }
    const newId = Math.max(...db.users.map(u => u.id), 0) + 1;
    const newUser: User = {
      id: newId,
      email,
      password,
      role: email.toLowerCase().includes('admin') ? UserRole.ADMIN : UserRole.CUSTOMER,
      emailVerified: false // Requires verification
    };
    db.users.push(newUser);
    saveDB(db);
    const { password: _, ...userSession } = newUser;
    return { success: true, message: 'PENDING_VERIFICATION', user: userSession as User };
  },
  verifyEmail: async (email: string): Promise<{ success: boolean; user?: User }> => {
    const db = getDB();
    const userIndex = db.users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    if (userIndex !== -1) {
      db.users[userIndex].emailVerified = true;
      saveDB(db);
      const { password: _, ...userSession } = db.users[userIndex];
      return { success: true, user: userSession as User };
    }
    return { success: false };
  }
};
