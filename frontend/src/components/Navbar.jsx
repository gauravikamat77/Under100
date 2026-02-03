import React, { useState, useEffect } from 'react';
import { ShoppingCart, User, Search, ShoppingBag, UserCircle, PlusCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Navbar = ({ setSearchTerm }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [cartCount, setCartCount] = useState(0);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    window.location.reload();
  };

  const fetchCartCount = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/cart/${user.userId}`);
      const count = res.data.reduce((acc, item) => acc + item.quantity, 0);
      setCartCount(count);
    } catch (err) {
      console.error("Error fetching count", err);
    }
  };

  useEffect(() => {
    fetchCartCount();
    window.addEventListener('cartUpdated', fetchCartCount);
    return () => window.removeEventListener('cartUpdated', fetchCartCount);
  }, [user]);

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-14 sm:h-16 gap-2">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <ShoppingBag className="text-blue-600 w-6 h-6 sm:w-7 sm:h-7" />
            <span className="text-xl font-bold text-gray-800 tracking-tight">
              Under<span className="text-blue-600">100</span>
            </span>
          </Link>

          {/* Desktop Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search deals..."
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-100 border-none rounded-full py-2 px-10 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            </div>
          </div>
           
          {/* Right Side Icons */}
          <div className="flex items-center gap-2 sm:gap-5">
            <Link to="/cart" className="relative text-blue-600 flex-shrink-0">
              <ShoppingCart size={22} className="sm:w-6 sm:h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold px-1 rounded-full ring-2 ring-white min-w-[16px] text-center">
                  {cartCount}
                </span>
              )}
            </Link>
            
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-blue-600 p-1 flex-shrink-0">
                <PlusCircle size={22} className="sm:w-6 sm:h-6" />
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-2 sm:gap-4">
                <Link to="/profile" className="text-blue-600 flex-shrink-0">
                  <UserCircle size={22} className="sm:w-6 sm:h-6" />
                </Link>
                {/* Fixed Logout Button */}
                <button 
                  onClick={handleLogout} 
                  className="text-[10px] sm:text-xs font-bold text-red-500 uppercase tracking-tighter hover:text-red-700 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="text-gray-600 flex-shrink-0">
                <User size={22} className="sm:w-6 sm:h-6" />
              </Link>
            )}
            
          </div>
        </div>
      </div>

      {/* Mobile Search Row */}
      <div className="md:hidden px-4 pb-3">
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search deals..."
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-50 border border-gray-100 rounded-lg py-2 px-10 text-sm outline-none focus:ring-1 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;