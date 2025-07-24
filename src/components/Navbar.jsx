import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useState } from "react";

const Navbar = ({ saleNotiCount = 0 }) => {
  const { state: authState, dispatch } = useAuth();
  const { user, wishlist = [] } = authState;
  const { state: cartState } = useCart();
  const cartCount = cartState.cart.reduce((sum, item) => sum + item.qty, 0);
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-2xl text-blue-600 tracking-tight">
          <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m13-9l2 9m-5-9V6a2 2 0 10-4 0v3m4 0h-4" /></svg>
          MiniShop
        </Link>
        <div className="flex gap-2 md:gap-6 items-center relative">
          <Link to="/" className="flex items-center gap-1 hover:text-blue-600 transition font-medium">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M13 5v6h6" /></svg>
            Home
          </Link>
          <Link to="/cart" className="relative flex items-center gap-1 hover:text-blue-600 transition font-medium">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m13-9l2 9m-5-9V6a2 2 0 10-4 0v3m4 0h-4" /></svg>
            Cart
            {cartCount > 0 && <span className="absolute -top-2 left-8 bg-red-500 text-white text-xs rounded-full px-2 py-0.5 font-bold shadow animate-pulse">{cartCount}</span>}
          </Link>
          {user && (
            <Link to="/wishlist" className="relative flex items-center gap-1 hover:text-pink-600 transition font-medium">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 016.364 0l.318.318.318-.318a4.5 4.5 0 116.364 6.364L12 21.364l-7.682-7.682a4.5 4.5 0 010-6.364z" /></svg>
              Yêu thích
              {wishlist.length > 0 && <span className="absolute -top-2 left-14 bg-pink-500 text-white text-xs rounded-full px-2 py-0.5 font-bold shadow animate-pulse">{wishlist.length}</span>}
            </Link>
          )}
          {user && <Link to="/orders" className="flex items-center gap-1 hover:text-purple-600 transition font-medium">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2a4 4 0 014-4h4a4 4 0 014 4v2M9 17H7a4 4 0 01-4-4V7a4 4 0 014-4h10a4 4 0 014 4v6a4 4 0 01-4 4h-2" /></svg>
            Lịch sử
          </Link>}
          {user && user.role === "admin" && <Link to="/admin" className="flex items-center gap-1 hover:text-orange-600 transition font-medium">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zm0 0V4m0 7v7m0 0h-4m4 0h4" /></svg>
            Admin
          </Link>}
          {!user && <Link to="/login" className="flex items-center gap-1 hover:text-blue-600 transition font-medium">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" /></svg>
            Login
          </Link>}
          {!user && <Link to="/register" className="flex items-center gap-1 hover:text-blue-600 transition font-medium">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Register
          </Link>}
          {user && (
            <div className="relative">
              <button onClick={() => setShowProfile((v) => !v)} className="flex items-center gap-2 focus:outline-none">
                <span className="hidden md:inline font-semibold text-blue-700">{user.name}</span>
                <span className="rounded-full bg-blue-100 w-9 h-9 flex items-center justify-center text-lg font-bold text-blue-700 border-2 border-blue-300">
                  {user.avatar ? <img src={user.avatar} alt="avatar" className="w-9 h-9 rounded-full object-cover" /> : user.name?.[0]?.toUpperCase() || "U"}
                </span>
                {/* Bell notification icon */}
                <span className="ml-2 relative">
                  <svg className="w-6 h-6 text-gray-400 hover:text-blue-500 transition" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                  {saleNotiCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1 font-bold animate-bounce">{saleNotiCount}</span>
                  )}
                </span>
              </button>
              {showProfile && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border z-50 animate-fade-in">
                  <Link to="/profile" className="block px-4 py-2 text-blue-700 hover:bg-gray-100 rounded-t-xl">Trang cá nhân</Link>
                  <div className="px-4 py-2 text-sm text-gray-700 border-b">{user.email}</div>
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100 rounded-b-xl">Đăng xuất</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
export default Navbar; 