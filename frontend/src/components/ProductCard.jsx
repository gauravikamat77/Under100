import React from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Trash2, Edit3 } from 'lucide-react';

const ProductCard = ({ product }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  const isAdmin = user?.role === 'admin';

  const handleDelete = async () => {
    if (window.confirm(`Permanently remove "${product.name}"?`)) {
      try {
        await axios.delete(`http://localhost:5000/api/products/${product.id}`);
        alert("Product removed.");
        window.location.reload();
      } catch (err) { alert("Delete failed"); }
    }
  };

  const addToCart = async () => {
    if (!user) return alert("Please login to shop!");
    try {
      await axios.post('http://localhost:5000/api/cart/add', {
        userId: user.userId, productId: product.id, quantity: 1
      });
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) { alert("Error adding to cart"); }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative group">
      <div className="h-48 overflow-hidden bg-gray-50 flex items-center justify-center">
        <img src={product.image_url} alt={product.name} className="w-full h-full object-contain p-4" />
      </div>
      
      <div className="p-4">
        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">{product.category}</span>
        <h3 className="font-bold text-gray-800 truncate">{product.name}</h3>
        
        <div className="mt-4 flex items-center justify-between">
          <span className="text-lg font-black text-gray-900">₹{product.price}</span>
          
          {isAdmin ? (
            <div className="flex gap-2">
              <Link 
                to={`/admin/edit/${product.id}`}
                className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"
              >
                <Edit3 size={18} />
              </Link>
              <button onClick={handleDelete} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          ) : (
            <button onClick={addToCart} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700">
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;