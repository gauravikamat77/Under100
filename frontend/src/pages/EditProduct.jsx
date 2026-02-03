import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save } from 'lucide-react';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: ''
  });

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        // You'll need this GET route in your backend (see below)
        const res = await axios.get(`http://localhost:5000/api/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        console.error("Fetch error", err);
        alert("Product not found");
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/products/${id}`, product);
      alert("Product updated successfully!");
      navigate('/'); // Redirect back to home
    } catch (err) {
      alert("Failed to update product");
    }
  };

  if (loading) return <div className="text-center p-20">Loading product details...</div>;

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white mt-10 rounded-2xl shadow-lg border">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 mb-6 hover:text-blue-600 transition">
        <ArrowLeft size={18} /> Back
      </button>

      <h2 className="text-2xl font-bold mb-6 text-gray-800">Edit Product</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Product Name</label>
          <input type="text" className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
            value={product.name} onChange={(e) => setProduct({...product, name: e.target.value})} required />
        </div>
        
        <div>
          <label className="block text-sm font-semibold mb-1">Description</label>
          <textarea className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" rows="4"
            value={product.description} onChange={(e) => setProduct({...product, description: e.target.value})} />
        </div>
        
        <div className="flex gap-4">
          <div className="w-1/2">
            <label className="block text-sm font-semibold mb-1">Price (₹)</label>
            <input type="number" className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
              value={product.price} onChange={(e) => setProduct({...product, price: e.target.value})} required />
          </div>
          <div className="w-1/2">
            <label className="block text-sm font-semibold mb-1">Category</label>
            <input type="text" className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
              value={product.category} onChange={(e) => setProduct({...product, category: e.target.value})} />
          </div>
        </div>

        <button type="submit" className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-md flex justify-center items-center gap-2 transition">
          <Save size={20} /> Save Changes
        </button>
      </form>
    </div>
  );
};

export default EditProduct;