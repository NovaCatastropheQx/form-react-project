import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { fetchProducts } from "../api/productApi";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const PAGE_SIZE = 8;

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState("");
  const navigate = useNavigate();
  const { state: authState, dispatch: authDispatch } = useAuth();
  const { user, wishlist = [] } = authState;
  const { dispatch: cartDispatch } = useCart();

  useEffect(() => {
    fetchProducts()
      .then((data) => {
        setProducts(data);
        setCategories([...(new Set(data.map((p) => p.category)))]);
        // Tìm min/max giá cho bộ lọc
        const prices = data.map((p) => p.price);
        setMinPrice(Math.min(...prices));
        setMaxPrice(Math.max(...prices));
      })
      .catch(() => setError("Lỗi tải sản phẩm!"))
      .finally(() => setLoading(false));
  }, []);

  // Filter & search nâng cao
  const filtered = products.filter(
    (p) =>
      (!category || p.category === category) &&
      (!search || p.title.toLowerCase().includes(search.toLowerCase())) &&
      (p.price >= (minPrice || 0)) &&
      (maxPrice ? p.price <= maxPrice : true) &&
      (rating ? Math.round(p.rating?.rate || 0) >= rating : true)
  );
  // Sắp xếp
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating-desc") return (b.rating?.rate || 0) - (a.rating?.rate || 0);
    if (sort === "rating-asc") return (a.rating?.rate || 0) - (b.rating?.rate || 0);
    if (sort === "sold-desc") return (b.rating?.count || 0) - (a.rating?.count || 0);
    if (sort === "newest") return b.id - a.id;
    return 0;
  });
  // Pagination
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paged = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [category, search, minPrice, maxPrice, rating, sort]);

  // Wishlist handlers
  const isWish = (id) => wishlist.includes(id);
  const toggleWish = (id) => {
    if (!user) {
      toast.info("Bạn cần đăng nhập để sử dụng wishlist!");
      return;
    }
    let newList = isWish(id) ? wishlist.filter((pid) => pid !== id) : [...wishlist, id];
    authDispatch({ type: "SET_WISHLIST", payload: { email: user.email, wishlist: newList } });
    toast.success(isWish(id) ? "Đã bỏ khỏi yêu thích!" : "Đã thêm vào yêu thích!");
  };

  // Quick Buy
  const handleQuickBuy = (product) => {
    localStorage.setItem("quickBuy", JSON.stringify(product));
    toast.success("Chuyển đến thanh toán sản phẩm này!");
    setTimeout(() => navigate("/checkout?quickBuy=1"), 800);
  };

  // Thêm vào giỏ hàng
  const handleAddToCart = (product) => {
    if (!user) {
      toast.info("Bạn cần đăng nhập để thêm vào giỏ hàng!");
      return;
    }
    cartDispatch({ type: "ADD_TO_CART", payload: product });
    toast.success("Đã thêm vào giỏ hàng!");
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-100 min-h-screen">
      <ToastContainer position="top-right" autoClose={1500} hideProgressBar theme="colored" />
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Banner */}
        <div className="relative rounded-2xl overflow-hidden mb-10 shadow-xl">
          <img src="https://images.unsplash.com/photo-1515168833906-d2a3b82b3029?auto=format&fit=crop&w=1200&q=80" alt="banner" className="w-full h-64 object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/70 to-purple-700/60 flex flex-col justify-center items-center text-white">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-2 drop-shadow-lg">MiniShop - Mua sắm hiện đại</h1>
            <p className="text-lg md:text-2xl mb-4 font-medium drop-shadow">Khám phá hàng ngàn sản phẩm chất lượng, giá tốt mỗi ngày!</p>
            <div className="flex flex-wrap gap-4 mt-4 items-center justify-center bg-white/80 rounded-xl p-4 shadow">
              <input className="rounded px-4 py-2 text-gray-800 w-64 max-w-full" placeholder="Tìm kiếm sản phẩm..." value={search} onChange={e => setSearch(e.target.value)} />
              <select className="rounded px-4 py-2 text-gray-700" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="">Tất cả danh mục</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {/* Lọc giá */}
              <div className="flex items-center gap-1">
                <span className="text-gray-600 text-sm">Giá:</span>
                <input type="number" min="0" className="w-20 px-2 py-1 rounded border" value={minPrice} onChange={e => setMinPrice(Number(e.target.value))} placeholder="Từ" />
                <span>-</span>
                <input type="number" min="0" className="w-20 px-2 py-1 rounded border" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} placeholder="Đến" />
                <span className="text-gray-600 text-sm">₫</span>
              </div>
              {/* Lọc đánh giá */}
              <div className="flex items-center gap-1">
                <span className="text-gray-600 text-sm">Đánh giá:</span>
                <select className="rounded px-2 py-1 text-gray-700" value={rating} onChange={e => setRating(Number(e.target.value))}>
                  <option value={0}>Tất cả</option>
                  <option value={5}>5★</option>
                  <option value={4}>4★ trở lên</option>
                  <option value={3}>3★ trở lên</option>
                  <option value={2}>2★ trở lên</option>
                  <option value={1}>1★ trở lên</option>
                </select>
              </div>
              {/* Sắp xếp */}
              <div className="flex items-center gap-1">
                <span className="text-gray-600 text-sm">Sắp xếp:</span>
                <select className="rounded px-2 py-1 text-gray-700" value={sort} onChange={e => setSort(e.target.value)}>
                  <option value="">Mặc định</option>
                  <option value="price-asc">Giá tăng dần</option>
                  <option value="price-desc">Giá giảm dần</option>
                  <option value="rating-desc">Đánh giá cao</option>
                  <option value="rating-asc">Đánh giá thấp</option>
                  <option value="sold-desc">Bán chạy</option>
                  <option value="newest">Mới nhất</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        {/* Sản phẩm */}
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Sản phẩm nổi bật</h2>
        {loading && <div className="text-center py-8">Đang tải sản phẩm...</div>}
        {error && <div className="text-center text-red-500 py-8">{error}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {paged.map((p) => (
            <div key={p.id} className="relative group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-4 flex flex-col items-center border border-transparent hover:border-blue-400">
              <button
                className={`absolute top-4 left-4 z-10 rounded-full p-2 bg-white shadow ${isWish(p.id) ? "text-pink-500" : "text-gray-400"}`}
                onClick={() => toggleWish(p.id)}
                title={isWish(p.id) ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill={isWish(p.id) ? "#ec4899" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 7.592c-1.204-4.012-6.478-4.012-7.682 0a4.013 4.013 0 00-7.682 0C2.248 11.604 6.478 16.5 12 21c5.522-4.5 9.752-9.396 9.752-13.408z" />
                </svg>
              </button>
              <div className="w-full flex justify-center">
                <img src={p.image} alt={p.title} className="w-36 h-36 object-contain mb-3 group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="font-semibold text-base mb-1 text-center line-clamp-2 min-h-[48px]">{p.title}</div>
              <span className="absolute top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow">{p.price.toLocaleString()}₫</span>
              <div className="flex gap-2 mt-4">
                <button className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 transition" onClick={() => handleAddToCart(p)}>
                  Thêm vào giỏ
                </button>
                <button className="bg-gradient-to-r from-pink-600 to-purple-600 text-white px-4 py-1 rounded hover:scale-105 transition font-semibold shadow" onClick={() => handleQuickBuy(p)}>
                  Mua ngay
                </button>
                <button className="bg-gray-200 text-gray-700 px-4 py-1 rounded hover:bg-gray-300 transition" onClick={() => navigate(`/product/${p.id}`)}>
                  Xem chi tiết
                </button>
              </div>
            </div>
          ))}
        </div>
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`px-4 py-2 rounded-full font-semibold border-2 transition-all duration-200 ${n === page ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white border-blue-600" : "bg-white border-gray-300 text-blue-700 hover:border-blue-400"}`}
              >
                {n}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default Home; 