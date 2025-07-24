import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchProductById, fetchProducts } from "../api/productApi";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const getReviews = (id) => JSON.parse(localStorage.getItem("reviews") || "{}")?.[id] || [];
const saveReview = (id, reviews) => {
  const all = JSON.parse(localStorage.getItem("reviews") || "{}") || {};
  all[id] = reviews;
  localStorage.setItem("reviews", JSON.stringify(all));
};

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { dispatch } = useCart();
  const [added, setAdded] = useState(false);
  const { state: authState } = useAuth();
  const { user } = authState;
  const [reviews, setReviews] = useState([]);
  const [myReview, setMyReview] = useState({ rating: 5, comment: "" });
  const [reviewed, setReviewed] = useState(false);
  const [related, setRelated] = useState([]);

  useEffect(() => {
    setLoading(true);
    fetchProductById(id)
      .then(setProduct)
      .catch(() => setError("Không tìm thấy sản phẩm!"))
      .finally(() => setLoading(false));
    setReviews(getReviews(id));
  }, [id]);

  useEffect(() => {
    if (user) {
      const allOrders = JSON.parse(localStorage.getItem("orders")) || [];
      const hasBought = allOrders.some(o => o.user?.email === user.email && o.items.some(i => i.id == id));
      setReviewed(reviews.some(r => r.email === user.email));
      setMyReview(r => ({ ...r, canReview: hasBought }));
    }
  }, [user, id, reviews]);

  // Gợi ý sản phẩm liên quan
  useEffect(() => {
    if (!product) return;
    fetchProducts().then((all) => {
      const rel = all.filter(
        (p) => p.category === product.category && p.id !== product.id
      ).slice(0, 4);
      setRelated(rel);
    });
  }, [product]);

  if (loading) return <div className="text-center py-8">Đang tải...</div>;
  if (error) return <div className="text-center text-red-500 py-8">{error}</div>;
  if (!product) return null;

  const handleAddToCart = () => {
    dispatch({ type: "ADD_TO_CART", payload: product });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const handleReview = (e) => {
    e.preventDefault();
    if (!user) return alert("Bạn cần đăng nhập để đánh giá!");
    if (!myReview.comment.trim()) return alert("Vui lòng nhập bình luận!");
    const newReviews = [
      ...reviews,
      {
        name: user.name,
        email: user.email,
        rating: myReview.rating,
        comment: myReview.comment,
        date: new Date().toLocaleString(),
      },
    ];
    setReviews(newReviews);
    saveReview(id, newReviews);
    setReviewed(true);
    setMyReview({ rating: 5, comment: "" });
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row gap-10 bg-white rounded-2xl shadow-xl p-8 items-center">
        <div className="flex-1 flex justify-center items-center">
          <img src={product.image} alt={product.title} className="w-72 h-72 object-contain rounded-xl border bg-gray-50" />
        </div>
        <div className="flex-1 flex flex-col justify-between">
          <h1 className="text-3xl font-bold mb-2 text-blue-700">{product.title}</h1>
          <div className="text-2xl font-bold text-purple-600 mb-4">{product.price.toLocaleString()}₫</div>
          <div className="mb-4 text-gray-700 leading-relaxed">{product.description}</div>
          <div className="mb-2 text-sm text-gray-500">Danh mục: {product.category}</div>
          <button
            className={`mt-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-full font-semibold shadow-lg hover:scale-105 transition-all duration-300 ${added ? "opacity-60" : ""}`}
            onClick={handleAddToCart}
            disabled={added}
          >
            {added ? "Đã thêm vào giỏ!" : "Thêm vào giỏ hàng"}
          </button>
        </div>
      </div>
      {/* Đánh giá sản phẩm */}
      <div className="mt-10 bg-white rounded-2xl shadow p-6">
        <h3 className="text-xl font-bold mb-4 text-blue-700">Đánh giá & bình luận</h3>
        {user && myReview.canReview && !reviewed && (
          <form onSubmit={handleReview} className="mb-6 flex flex-col md:flex-row md:items-end gap-4">
            <div>
              <label className="block font-semibold mb-1">Số sao</label>
              <select value={myReview.rating} onChange={e => setMyReview(r => ({ ...r, rating: Number(e.target.value) }))} className="rounded px-3 py-2 border">
                {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} sao</option>)}
              </select>
            </div>
            <div className="flex-1">
              <label className="block font-semibold mb-1">Bình luận</label>
              <input value={myReview.comment} onChange={e => setMyReview(r => ({ ...r, comment: e.target.value }))} className="w-full rounded px-3 py-2 border" placeholder="Nhận xét của bạn..." />
            </div>
            <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700 transition">Gửi đánh giá</button>
          </form>
        )}
        {!user && <div className="text-gray-500 mb-4">Đăng nhập để đánh giá sản phẩm.</div>}
        {user && !myReview.canReview && <div className="text-gray-500 mb-4">Chỉ có thể đánh giá khi đã mua sản phẩm này.</div>}
        {reviewed && <div className="text-green-600 mb-4">Bạn đã đánh giá sản phẩm này.</div>}
        <div className="divide-y">
          {reviews.length === 0 && <div className="text-gray-500">Chưa có đánh giá nào.</div>}
          {reviews.map((r, idx) => (
            <div key={idx} className="py-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-blue-700">{r.name}</span>
                <span className="text-yellow-500">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                <span className="text-xs text-gray-400">{r.date}</span>
              </div>
              <div className="text-gray-700">{r.comment}</div>
            </div>
          ))}
        </div>
      </div>
      {/* Gợi ý sản phẩm liên quan */}
      {related.length > 0 && (
        <div className="mt-10">
          <h3 className="text-xl font-bold mb-4 text-blue-700">Sản phẩm liên quan</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {related.map((p) => (
              <div key={p.id} className="bg-white rounded-xl shadow p-4 flex flex-col items-center">
                <img src={p.image} alt={p.title} className="w-24 h-24 object-contain mb-2" />
                <div className="font-semibold text-sm mb-1 text-center line-clamp-2 min-h-[40px]">{p.title}</div>
                <div className="text-blue-600 font-bold mb-2">{p.price.toLocaleString()}₫</div>
                <button className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 transition" onClick={() => window.location.href = `/product/${p.id}`}>Xem chi tiết</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default ProductDetail; 