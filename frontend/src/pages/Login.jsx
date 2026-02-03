import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const res = await axios.post('http://localhost:5000/api/login', { email, password });
    
    localStorage.setItem('token', res.data.token);
    
    // We use the 'email' variable from our useState directly 
    // to be 100% sure it gets saved.
    const userToSave = { 
      name: res.data.name, 
      role: res.data.role, 
      userId: res.data.userId,
      email: email // This 'email' comes from your useState('')
    };

    localStorage.setItem('user', JSON.stringify(userToSave));
    
    alert(`Welcome back, ${res.data.name}!`);
    navigate('/'); 
    window.location.reload(); 
  } catch (err) {
    alert(err.response?.data?.error || "Login failed");
  }
};

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">Welcome Back</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email Address</label>
            <input type="email" required className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" 
              onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input type="password" required className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" 
              onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition">
            Sign In
          </button>
        </form>
        <p className="mt-6 text-center text-gray-600">
          New to Under100? <Link to="/register" className="text-blue-600 font-semibold">Create account</Link>
        </p>
        <div>
  
  <input type="password" required className="..." onChange={(e) => setPassword(e.target.value)} />
  
  {/* Add this link */}
  <div className="flex justify-end mt-1">
    <Link to="/forgot-password" size={18} className="text-xs text-blue-600 hover:underline">
      Forgot Password?
    </Link>
  </div>
</div>
      </div>
    </div>
  );
};

export default Login;