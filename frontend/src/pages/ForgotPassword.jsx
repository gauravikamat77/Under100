import React, { useState } from 'react';
import axios from 'axios';
import { Mail, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', msg: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', msg: '' }); // Clear previous messages

    try {
      // The 'await' belongs HERE, inside the async handleSubmit function
      const res = await axios.post('http://localhost:5000/api/forgot-password', { email });
      setStatus({ type: 'success', msg: res.data.message });
    } catch (err) {
      setStatus({ 
        type: 'error', 
        msg: err.response?.data?.error || "Something went wrong. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4 bg-gray-50">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
        <Link to="/login" className="flex items-center gap-1 text-gray-500 hover:text-blue-600 mb-6 transition">
          <ArrowLeft size={16} /> <span className="text-sm font-medium">Back to Login</span>
        </Link>
        
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Forgot Password?</h2>
        <p className="text-gray-500 text-sm mb-8">Enter your email and we'll send you a reset link.</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative">
            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Email Address</label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
              <input 
                type="email" 
                required 
                className="w-full p-3 pl-10 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition disabled:bg-blue-300"
          >
            {loading ? "Sending link..." : "Send Reset Link"}
          </button>
        </form>

        {status.msg && (
          <div className={`mt-6 p-4 rounded-xl text-sm font-medium ${
            status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {status.msg}
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;