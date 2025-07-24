import { useEffect, useState } from "react";
import { fetchProducts } from "../api/productApi";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Wishlist = () => {
  const { state: authState, dispatch } = useAuth();
  const { user, wishlist = [] } = authState;
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  if (!user)
    return <div className="max-w-2xl mx-auto py-12 text-center">Bạn cần đăng nhập để xem danh sách yêu thích.</div>;

  const wishProducts = products.filter((p) => wishlist.includes(p.id));

  const toggleWish = (id) => {
    let newList = wishlist.includes(id) ? wishlist.filter((pid) => pid !== id) : [...wishlist, id];
    dispatch({ type: "SET_WISHLIST", payload: { email: user.email, wishlist: newList } });
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-100 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-extrabold text-blue-700 mb-10 text-center tracking-tight">Sản phẩm yêu thích</h2>
        {wishProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24">
            <svg className="w-20 h-20 text-pink-300 mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 016.364 0l.318.318.318-.318a4.5 4.5 0 116.364 6.364L12 21.364l-7.682-7.682a4.5 4.5 0 010-6.364z" /></svg>
            <div className="text-lg text-gray-400 font-semibold">Bạn chưa có sản phẩm yêu thích nào.</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {wishProducts.map((p) => (
              <div key={p.id} className="relative group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-4 flex flex-col items-center border border-transparent hover:border-pink-400">
                <button
                  className={`absolute top-4 left-4 z-10 rounded-full p-2 bg-white shadow text-pink-500`}
                  onClick={() => toggleWish(p.id)}
                  title="Bỏ khỏi yêu thích"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="#ec4899" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 7.592c-1.204-4.012-6.478-4.012-7.682 0a4.013 4.013 0 00-7.682 0C2.248 11.604 6.478 16.5 12 21c5.522-4.5 9.752-9.396 9.752-13.408z" />
                  </svg>
                </button>
                <div className="w-full flex justify-center">
                  <img src={p.image} alt={p.title} className="w-36 h-36 object-contain mb-3 group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="font-semibold text-base mb-1 text-center line-clamp-2 min-h-[48px]">{p.title}</div>
                <span className="absolute top-4 right-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow">{p.price.toLocaleString()}₫</span>
                <button className="mt-4 bg-gradient-to-r from-pink-600 to-purple-600 text-white px-6 py-2 rounded-full font-semibold shadow hover:scale-105 hover:shadow-xl transition-all duration-300" onClick={() => navigate(`/product/${p.id}`)}>
                  Xem chi tiết
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default Wishlist; 