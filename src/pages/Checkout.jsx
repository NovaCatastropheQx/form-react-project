import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const validate = (values) => {
  const errors = {};
  if (!values.name) errors.name = "Vui lòng nhập tên";
  if (!values.email) errors.email = "Vui lòng nhập email";
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email)) errors.email = "Email không hợp lệ";
  if (!values.address) errors.address = "Vui lòng nhập địa chỉ";
  if (!values.phone) errors.phone = "Vui lòng nhập số điện thoại";
  else if (!/^\d{9,11}$/.test(values.phone)) errors.phone = "Số điện thoại không hợp lệ";
  return errors;
};

const Checkout = () => {
  const { state, dispatch } = useCart();
  const { cart } = state;
  const { state: authState } = useAuth();
  const { user } = authState;
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ name: "", email: "", address: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [quickBuy, setQuickBuy] = useState(null);

  useEffect(() => {
    if (location.search.includes("quickBuy=1")) {
      const qb = JSON.parse(localStorage.getItem("quickBuy"));
      if (qb) setQuickBuy(qb);
    }
  }, [location.search]);

  const total = quickBuy
    ? quickBuy.price
    : cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      // Lưu đơn hàng vào localStorage
      const orders = JSON.parse(localStorage.getItem("orders")) || [];
      const newOrder = {
        id: Date.now(),
        user: user ? { name: user.name, email: user.email, role: user.role } : { name: values.name, email: values.email, role: "guest" },
        info: values,
        items: quickBuy ? [{ ...quickBuy, qty: 1 }] : cart,
        total,
        status: "Đang xử lý",
        date: new Date().toLocaleString(),
      };
      localStorage.setItem("orders", JSON.stringify([newOrder, ...orders]));
      setSuccess(true);
      toast.success("Đặt hàng thành công!");
      dispatch({ type: "CLEAR_CART" });
      localStorage.removeItem("quickBuy");
      setTimeout(() => navigate("/"), 2000);
    }
  };

  if (!cart.length && !quickBuy && !success)
    return <div className="max-w-2xl mx-auto py-12 text-center">Giỏ hàng trống.</div>;

  return (
    <div className="max-w-xl mx-auto py-8 px-4">
      <ToastContainer position="top-right" autoClose={1500} hideProgressBar theme="colored" />
      <h2 className="text-2xl font-bold mb-6">Thanh toán</h2>
      {success ? (
        <div className="text-green-600 text-center text-lg font-semibold py-8">Đặt hàng thành công! Cảm ơn bạn.</div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded shadow p-6 space-y-4">
          <div>
            <label className="block font-semibold mb-1">Tên người nhận</label>
            <input name="name" value={values.name} onChange={handleChange} className="w-full border rounded px-3 py-2" />
            {errors.name && <div className="text-red-500 text-sm mt-1">{errors.name}</div>}
          </div>
          <div>
            <label className="block font-semibold mb-1">Email</label>
            <input name="email" value={values.email} onChange={handleChange} className="w-full border rounded px-3 py-2" />
            {errors.email && <div className="text-red-500 text-sm mt-1">{errors.email}</div>}
          </div>
          <div>
            <label className="block font-semibold mb-1">Địa chỉ</label>
            <input name="address" value={values.address} onChange={handleChange} className="w-full border rounded px-3 py-2" />
            {errors.address && <div className="text-red-500 text-sm mt-1">{errors.address}</div>}
          </div>
          <div>
            <label className="block font-semibold mb-1">Số điện thoại</label>
            <input name="phone" value={values.phone} onChange={handleChange} className="w-full border rounded px-3 py-2" />
            {errors.phone && <div className="text-red-500 text-sm mt-1">{errors.phone}</div>}
          </div>
          {/* Hiển thị sản phẩm Quick Buy nếu có */}
          {quickBuy && (
            <div className="bg-blue-50 border border-blue-200 rounded p-4 flex items-center gap-4 mb-2">
              <img src={quickBuy.image} alt={quickBuy.title} className="w-16 h-16 object-contain rounded" />
              <div className="flex-1">
                <div className="font-semibold">{quickBuy.title}</div>
                <div className="text-blue-600 font-bold">{quickBuy.price.toLocaleString()}₫</div>
              </div>
            </div>
          )}
          <div className="font-bold text-right mb-2">Tổng tiền: {total.toLocaleString()}₫</div>
          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition w-full">Đặt hàng</button>
        </form>
      )}
    </div>
  );
};
export default Checkout; 