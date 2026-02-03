import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Save, ShieldCheck, Trash2, AlertTriangle } from 'lucide-react';

const Profile = () => {
  const navigate = useNavigate();
  
  // 1. Get the latest user data immediately on load
  const getStoredUser = () => JSON.parse(localStorage.getItem('user'));
  const storedUser = getStoredUser();

  // 2. Initialize state DIRECTLY with stored data so it's there on first render
  const [formData, setFormData] = useState({
    name: storedUser?.name || '',
    email: storedUser?.email || '', // Ensure your login stores it as 'email'
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });

  // 3. Fallback: Sync state if localStorage changes or on initial mount
  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, []);

  const handleInfoUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/users/update-info/${storedUser.userId}`, formData);
      
      const updatedUser = { ...storedUser, ...formData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      alert("Profile info updated!");
      window.location.reload(); 
    } catch (err) {
      alert(err.response?.data?.error || "Update failed");
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/users/change-password/${storedUser.userId}`, passwords);
      alert("Password changed successfully!");
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      alert(err.response?.data?.error || "Password change failed");
    }
  };

  const handleDeleteAccount = async () => {
    const confirmFirst = window.confirm("Are you absolutely sure? This will permanently delete your account and order history.");
    
    if (confirmFirst) {
      const confirmSecond = window.prompt("Type 'DELETE' to confirm account removal:");
      
      if (confirmSecond === 'DELETE') {
        try {
          await axios.delete(`http://localhost:5000/api/users/${storedUser.userId}`);
          alert("Your account has been successfully deleted.");
          localStorage.clear();
          navigate('/login');
          window.location.reload(); 
        } catch (err) {
          alert("Error deleting account. Please try again later.");
        }
      } else {
        alert("Deletion cancelled. Confirmation text did not match.");
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto my-10 px-4 font-sans">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
        <div className="flex items-center gap-4 mb-8 border-b pb-6">
          <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg">
            <User size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Account Settings</h2>
            <p className="text-gray-500 text-sm">Update your personal information and security.</p>
          </div>
        </div>

        {/* SECTION 1: Personal Info */}
        <form onSubmit={handleInfoUpdate} className="space-y-6 mb-12">
          <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
            <User size={18} className="text-blue-500" /> Personal Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Full Name</label>
              <input 
                type="text" 
                className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition"
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Email Address</label>
              <input 
                type="email" 
                className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition"
                value={formData.email} 
                onChange={(e) => setFormData({...formData, email: e.target.value})} 
                required
              />
            </div>
          </div>
          <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition flex items-center gap-2 shadow-md">
            <Save size={18} /> Update Info
          </button>
        </form>

        <hr className="mb-10" />

        {/* SECTION 2: Password Change */}
        <form onSubmit={handlePasswordUpdate} className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
            <Lock size={18} className="text-red-500" /> Security
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">Current Password</label>
              <input 
                type="password" 
                placeholder="••••••••"
                className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 transition"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({...passwords, currentPassword: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase ml-1">New Password</label>
              <input 
                type="password" 
                placeholder="Enter new password"
                className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 transition"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
              />
            </div>
          </div>
          <button type="submit" className="bg-gray-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-black transition flex items-center gap-2 shadow-md">
            <ShieldCheck size={18} /> Change Password
          </button>
        </form>

        {/* SECTION 3: Danger Zone */}
        <div className="mt-12 pt-8 border-t border-red-100">
          <div className="bg-red-50 rounded-2xl p-6 border border-red-100">
            <h3 className="text-lg font-bold text-red-700 flex items-center gap-2 mb-2">
              <AlertTriangle size={20} /> Danger Zone
            </h3>
            <p className="text-sm text-red-600 mb-6">
              Once you delete your account, there is no going back. All your data will be permanently removed.
            </p>
            <button 
              onClick={handleDeleteAccount}
              className="flex items-center gap-2 bg-white text-red-600 border border-red-200 px-6 py-3 rounded-xl font-bold hover:bg-red-600 hover:text-white transition-all shadow-sm active:scale-95"
            >
              <Trash2 size={18} /> Delete My Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;