import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { ClockIcon } from "@heroicons/react/24/outline";

const OrderHistory = () => {
  const { state } = useAuth();
  const { user } = state;
  const [detail, setDetail] = useState(null);

  if (!user)
    return <div className="max-w-2xl mx-auto py-12 text-center">Bạn cần đăng nhập để xem lịch sử mua hàng.</div>;

  const allOrders = JSON.parse(localStorage.getItem("orders")) || [];
  const orders = allOrders.filter((o) => o.user?.email === user.email);

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-100 min-h-screen">
      <div className="max-w-4xl mx-auto py-10 px-4">
        <h2 className="text-3xl font-bold flex items-center gap-2 mb-8 text-blue-700">
          <span className="bg-gradient-to-r from-blue-400 to-purple-500 p-2 rounded-full text-white"><ClockIcon className="w-7 h-7" /></span>
          Lịch sử mua hàng
        </h2>
        {orders.length === 0 ? (
          <div className="text-center text-gray-500 py-12">Bạn chưa có đơn hàng nào.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full rounded-xl overflow-hidden shadow-xl bg-white">
              <thead>
                <tr className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                  <th className="py-3 px-4">Mã đơn</th>
                  <th className="py-3 px-4">Ngày đặt</th>
                  <th className="py-3 px-4">Tổng tiền</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-blue-50 transition">
                    <td className="py-2 px-4 font-mono">#{o.id}</td>
                    <td className="py-2 px-4">{o.date}</td>
                    <td className="py-2 px-4 text-right font-semibold">{o.total?.toLocaleString()}₫</td>
                    <td className="py-2 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold 
                        ${o.status === 'Đang xử lý' ? 'bg-yellow-100 text-yellow-700' :
                          o.status === 'Đã giao' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-2 px-4">
                      <button className="px-3 py-1 bg-gradient-to-r from-blue-400 to-purple-500 text-white rounded-lg shadow hover:scale-105 transition font-semibold" onClick={() => setDetail(o)}>
                        Xem chi tiết
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Modal chi tiết đơn hàng */}
        {detail && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg relative">
              <button className="absolute top-2 right-2 text-2xl text-gray-400 hover:text-red-500 transition" onClick={() => setDetail(null)}>&times;</button>
              <h4 className="text-xl font-bold mb-2 text-blue-700">Chi tiết đơn hàng #{detail.id}</h4>
              <div className="mb-2 text-sm text-gray-600">Ngày đặt: {detail.date}</div>
              <div className="mb-2 font-semibold">Sản phẩm:</div>
              <ul className="list-disc pl-6 text-gray-700">
                {detail.items.map((p, idx) => (
                  <li key={idx}>{p.title} - <span className="font-semibold">SL: {p.qty}</span> - Giá: <span className="text-blue-600">{p.price.toLocaleString()}₫</span></li>
                ))}
              </ul>
              <div className="mt-4 font-bold text-lg text-right text-purple-600">Tổng tiền: {detail.total?.toLocaleString()}₫</div>
              <div className="mt-2">Trạng thái: <span className={`px-3 py-1 rounded-full text-xs font-bold 
                ${detail.status === 'Đang xử lý' ? 'bg-yellow-100 text-yellow-700' :
                  detail.status === 'Đã giao' ? 'bg-green-100 text-green-700' :
                  'bg-red-100 text-red-700'}`}>{detail.status}</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default OrderHistory; 