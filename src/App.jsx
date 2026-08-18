import React, { useState, useEffect } from 'react';
import { ShoppingCart, Sparkles, TrendingUp, Package, CheckCircle, AlertCircle } from 'lucide-react';
import { getProducts, placeOrder, getAnalyticsDashboard, getRecommendations } from './services/api';

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [customerEmail, setCustomerEmail] = useState('developer@example.com');
  const [statusMessage, setStatusMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCatalogAndAnalytics();
  }, []);

  const loadCatalogAndAnalytics = async () => {
    try {
      const [prodRes, analyticsRes] = await Promise.all([
        getProducts(),
        getAnalyticsDashboard()
      ]);
      setProducts(prodRes.data);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error("Error loading initial data:", err);
    }
  };

  const addToCart = async (product) => {
    setCart((prev) => {
      const exists = prev.find(item => item.id === product.id);
      if (exists) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });

    // Trigger Python AI recommendation for clicked product
    try {
      const recRes = await getRecommendations(product.id);
      setRecommended(recRes.data.recommendations || []);
    } catch (err) {
      console.error("Error fetching AI recommendations:", err);
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    setStatusMessage(null);

    const payload = {
      customerEmail: customerEmail,
      items: cart.map(item => ({
        productId: item.id,
        quantity: item.quantity
      }))
    };

    try {
      const res = await placeOrder(payload);
      setStatusMessage({ type: 'success', text: `Order ${res.data.orderNumber} placed successfully! Total: $${res.data.totalAmount}` });
      setCart([]);
      loadCatalogAndAnalytics(); // Refresh analytics & stocks
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Order failed. Check inventory.';
      setStatusMessage({ type: 'error', text: errMsg });
    } finally {
      setLoading(false);
    }
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Package className="text-indigo-400 w-7 h-7" />
            <h1 className="text-xl font-bold tracking-tight">CloudStore <span className="text-xs bg-indigo-600 px-2 py-0.5 rounded text-white font-normal">Microservices Live</span></h1>
          </div>
          <div className="text-sm text-slate-400">
            Backend: <span className="text-emerald-400 font-mono">Java:8080</span> | AI: <span className="text-emerald-400 font-mono">Python:8000</span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left 2 Cols: Product Catalog */}
        <div className="lg:col-span-2 space-y-8">

          {/* Notifications */}
          {statusMessage && (
            <div className={`p-4 rounded-lg flex items-center gap-3 ${statusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
              {statusMessage.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span className="text-sm font-medium">{statusMessage.text}</span>
            </div>
          )}

          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Product Catalog</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {products.map((product) => (
                <div key={product.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-md transition">
                  <img src={product.imageUrl} alt={product.name} className="h-44 w-full object-cover" />
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">{product.category}</span>
                      <h3 className="text-lg font-bold text-slate-900 mt-1">{product.name}</h3>
                      <p className="text-slate-500 text-xs mt-1 line-clamp-2">{product.description}</p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xl font-bold text-slate-900">${product.price}</span>
                        <p className="text-xs text-slate-400">Stock: {product.stockQuantity}</p>
                      </div>
                      <button
                        onClick={() => addToCart(product)}
                        disabled={product.stockQuantity === 0}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${product.stockQuantity === 0 ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}
                      >
                        {product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Recommended Section */}
          {recommended.length > 0 && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-2xl border border-indigo-100">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="text-indigo-600 w-5 h-5" />
                <h3 className="text-lg font-bold text-indigo-950">Python AI: Frequently Bought Together</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {recommended.map(item => (
                  <div key={item.id} className="bg-white p-3 rounded-lg border border-indigo-100 flex flex-col justify-between shadow-sm">
                    <p className="font-semibold text-sm text-slate-800">{item.name}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">${item.price}</span>
                      <button onClick={() => addToCart(item)} className="text-xs text-indigo-600 font-semibold hover:underline">+ Add</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Col: Cart & Python Analytics Dashboard */}
        <div className="space-y-8">

          {/* Cart Box */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-indigo-600" /> Cart ({cart.reduce((a, b) => a + b.quantity, 0)})
              </h2>
              {cart.length > 0 && <button onClick={() => setCart([])} className="text-xs text-red-500 hover:underline">Clear</button>}
            </div>

            {cart.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">Cart is empty</p>
            ) : (
              <div className="space-y-3 divide-y divide-slate-100">
                {cart.map(item => (
                  <div key={item.id} className="pt-3 flex justify-between items-center text-sm">
                    <div>
                      <p className="font-medium text-slate-800">{item.name}</p>
                      <p className="text-xs text-slate-400">{item.quantity} x ${item.price}</p>
                    </div>
                    <span className="font-bold text-slate-900">${(item.quantity * item.price).toFixed(2)}</span>
                  </div>
                ))}
                <div className="pt-4 flex justify-between items-center font-bold text-slate-900 text-base">
                  <span>Total Amount</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
              </div>
            )}

            <div className="mt-6 space-y-3">
              <label className="block text-xs font-semibold text-slate-600">Customer Email (for JPA persistence)</label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button
                onClick={handleCheckout}
                disabled={cart.length === 0 || loading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-lg text-sm transition disabled:bg-slate-300"
              >
                {loading ? 'Processing Transaction...' : 'Place Order via Spring Boot'}
              </button>
            </div>
          </div>

          {/* Python Live Analytics Card */}
          {analytics && (
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base">Python Live Intelligence</h3>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-slate-800 p-3 rounded-xl">
                  <p className="text-xs text-slate-400">Total Revenue</p>
                  <p className="text-lg font-bold text-emerald-400">${analytics.totalRevenue}</p>
                </div>
                <div className="bg-slate-800 p-3 rounded-xl">
                  <p className="text-xs text-slate-400">Processed Orders</p>
                  <p className="text-lg font-bold text-white">{analytics.totalOrders}</p>
                </div>
              </div>

              {analytics.topSellingProducts?.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wide">Top Selling Items</p>
                  <div className="space-y-1.5">
                    {analytics.topSellingProducts.map((p, i) => (
                      <div key={i} className="flex justify-between text-xs bg-slate-800/60 px-3 py-1.5 rounded-lg">
                        <span className="text-slate-300 truncate max-w-[150px]">{p.name}</span>
                        <span className="font-mono text-emerald-400 font-bold">{p.sold} sold</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default App;