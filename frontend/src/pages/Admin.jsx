import React, { useState } from 'react';
import axios from 'axios';
import { Upload, X } from 'lucide-react';

const Admin = () => {
  const [product, setProduct] = useState({ 
    name: '', 
    description: '', 
    price: '', 
    category: '' 
  });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // PRICE VALIDATION REMOVED
    if (!imageFile) return alert("Please upload an image!");

    const data = new FormData();
    data.append('name', product.name);
    data.append('description', product.description);
    data.append('price', product.price);
    data.append('category', product.category);
    data.append('image', imageFile);

    try {
      await axios.post('http://localhost:5000/api/products', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      alert("Product added successfully!");
      
      // Reset form
      setProduct({ name: '', description: '', price: '', category: '' });
      setImageFile(null);
      setPreview(null);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Error adding product");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white mt-10 rounded-2xl shadow-lg border">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Add New Product</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <input 
          type="text" 
          placeholder="Product Name" 
          className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
          value={product.name} 
          onChange={(e) => setProduct({...product, name: e.target.value})} 
          required 
        />
        
        <textarea 
          placeholder="Description" 
          className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
          value={product.description} 
          onChange={(e) => setProduct({...product, description: e.target.value})} 
        />
        
        <div className="flex gap-4">
          <input 
            type="number" 
            placeholder="Price" // Updated placeholder
            className="w-1/2 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
            value={product.price} 
            onChange={(e) => setProduct({...product, price: e.target.value})} 
            required 
          />
          <input 
            type="text" 
            placeholder="Category" 
            className="w-1/2 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
            value={product.category} 
            onChange={(e) => setProduct({...product, category: e.target.value})} 
          />
        </div>

        <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center hover:border-blue-500 transition-colors">
          {!preview ? (
            <label className="flex flex-col items-center cursor-pointer">
              <Upload className="text-gray-400 mb-2" size={32} />
              <span className="text-sm text-gray-500">Click to upload product image</span>
              <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
            </label>
          ) : (
            <div className="relative w-full h-40">
              <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />
              <button 
                type="button"
                onClick={() => {setPreview(null); setImageFile(null);}}
                className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>

        <button type="submit" className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-md transition-all active:scale-95">
          Publish Product
        </button>
      </form>
    </div>
  );
};

export default Admin;