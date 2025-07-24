import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { TrashIcon } from "@heroicons/react/24/solid";

const CartPage = () => {
  const { state, dispatch } = useCart();
  const { cart } = state;
  const navigate = useNavigate();

  const handleRemove = (id) => {
    dispatch({ type: "REMOVE_FROM_CART", payload: id });
  };
  const handleChangeQty = (id, delta) => {
    dispatch({ type: "CHANGE_QTY", payload: { id, delta } });
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (!cart.length)
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-purple-100 py-20">
        <svg className="w-24 h-24 text-blue-300 mb-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9m13-9l2 9m-5-9V6a2 2 0 10-4 0v3m4 0h-4" /></svg>
        <div className="text-2xl font-bold text-blue-700 mb-2">Giỏ hàng của bạn đang trống.</div>
        <button onClick={()=>navigate('/')} className="mt-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full font-semibold shadow hover:scale-105 transition-all duration-200">Quay lại mua sắm</button>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <h2 className="text-3xl font-bold mb-8 text-blue-700 flex items-center gap-2">🛒 Giỏ hàng</h2>
      <div className="space-y-6 mb-8">
        {cart.map((item) => (
          <div key={item.id} className="flex items-center bg-white rounded-2xl shadow-lg p-4 gap-4 hover:shadow-2xl transition">
            <img src={item.image} alt={item.title} className="w-20 h-20 object-contain rounded-xl border" />
            <div className="flex-1">
              <div className="font-semibold text-lg mb-1">{item.title}</div>
              <div className="text-purple-600 font-bold text-xl">{item.price.toLocaleString()}₫</div>
              <div className="flex items-center gap-2 mt-2">
                <button onClick={() => handleChangeQty(item.id, -1)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 text-xl font-bold flex items-center justify-center">-</button>
                <span className="font-bold">{item.qty}</span>
                <button onClick={() => handleChangeQty(item.id, 1)} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-blue-100 text-xl font-bold flex items-center justify-center">+</button>
                <button onClick={() => handleRemove(item.id)} className="ml-4 text-red-500 hover:scale-125 transition" title="Xóa khỏi giỏ hàng">
                  <TrashIcon className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between items-center mt-8">
        <div className="text-xl font-bold text-gray-700">Tổng: <span className="text-purple-600">{total.toLocaleString()}₫</span></div>
        <button onClick={()=>navigate('/checkout')} className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-bold shadow hover:scale-105 transition">Thanh toán</button>
      </div>
    </div>
  );
};
export default CartPage; 