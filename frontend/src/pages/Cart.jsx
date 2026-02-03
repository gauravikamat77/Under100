import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2 } from 'lucide-react';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));

  const fetchCart = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/cart/${user.userId}`);
      setCartItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const removeItem = async (cartId) => {
    try {
      await axios.delete(`http://localhost:5000/api/cart/remove/${cartId}`);
      fetchCart(); // Refresh list
    } catch (err) {
      alert("Error removing item");
    }
  };

  useEffect(() => { fetchCart(); }, []);

  if (!user) return <div className="p-10 text-center">Please login to view your cart.</div>;

  const total = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  
  const handleCheckout = async () => {
    if (cartItems.length === 0) return alert("Your cart is empty!");
    
    try {
        // 1. Call the clear cart API
        await axios.delete(`http://localhost:5000/api/cart/clear/${user.userId}`);
        
        // 2. Notify the Navbar to reset the badge
        window.dispatchEvent(new Event('cartUpdated'));
        
        // 3. Show success message
        alert("🎉 Order Placed Successfully! Thank you for shopping with Under100.");
        
        // 4. Refresh local state
        setCartItems([]);
    } catch (err) {
        alert("Checkout failed. Please try again.");
    }
};

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">Your Shopping Cart</h2>
      
      {cartItems.length === 0 ? (
        <p className="text-gray-500">Your cart is empty.</p>
      ) : (
        <div className="space-y-4">
          {cartItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border">
              <div>
                <h3 className="font-semibold text-lg">{item.name}</h3>
                <p className="text-gray-600">₹{item.price} x {item.quantity}</p>
              </div>
              <button onClick={() => removeItem(item.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-full">
                <Trash2 size={20} />
              </button>
            </div>
          ))}
          
          <div className="mt-8 border-t pt-6 flex justify-between items-center">
            <span className="text-xl font-bold">Total: ₹{total.toFixed(2)}</span>
           <button onClick={handleCheckout} className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-green-700 transition-all active:scale-95">
                Checkout (₹{total.toFixed(2)})
           </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;