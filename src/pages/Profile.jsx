import { useAuth } from "../context/AuthContext";
import { useState, useRef } from "react";

const Profile = () => {
  const { state, dispatch } = useAuth();
  const { user } = state;
  const [name, setName] = useState(user?.name || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [gender, setGender] = useState(user?.gender || "");
  const [dob, setDob] = useState(user?.dob || "");
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef();

  if (!user) return <div className="max-w-2xl mx-auto py-12 text-center">Bạn cần đăng nhập để xem trang cá nhân.</div>;

  const handleSave = (e) => {
    e.preventDefault();
    const updated = { ...user, name, avatar, gender, dob };
    dispatch({ type: "LOGIN", payload: updated });
    setSuccess(true);
    setTimeout(() => setSuccess(false), 1500);
  };

  // Lịch sử đơn hàng
  const allOrders = JSON.parse(localStorage.getItem("orders")) || [];
  const orders = allOrders.filter((o) => o.user?.email === user.email);

  // Xử lý chọn file ảnh
  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => setAvatar(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-100 min-h-screen py-10">
      <div className="max-w-lg mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-transparent hover:border-blue-300 transition p-10 flex flex-col items-center gap-8 mb-10">
          <h2 className="text-3xl font-extrabold text-blue-700 mb-2 tracking-tight">Trang cá nhân</h2>
          <form onSubmit={handleSave} className="w-full flex flex-col items-center gap-6">
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 border-4 border-blue-300 flex items-center justify-center overflow-hidden cursor-pointer shadow-lg hover:ring-4 hover:ring-blue-400 transition-all duration-200 group"
                onClick={handleAvatarClick}
                title="Đổi ảnh đại diện"
              >
                {avatar ? <img src={avatar} alt="avatar" className="w-28 h-28 object-cover group-hover:scale-110 transition-transform duration-200" /> : <span className="text-5xl font-bold text-blue-700">{name?.[0]?.toUpperCase() || "U"}</span>}
              </div>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
              <span className="text-xs text-gray-400 mt-1">Nhấn vào ảnh để đổi avatar</span>
            </div>
            <div className="w-full flex flex-col gap-2">
              <label className="block font-semibold text-gray-700">Tên hiển thị</label>
              <input value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-3 border-2 border-blue-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg transition" />
            </div>
            <div className="w-full flex flex-col gap-2">
              <label className="block font-semibold text-gray-700">Giới tính</label>
              <select value={gender} onChange={e => setGender(e.target.value)} className="w-full px-4 py-3 border-2 border-blue-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg transition">
                <option value="">Chọn giới tính</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            </div>
            <div className="w-full flex flex-col gap-2">
              <label className="block font-semibold text-gray-700">Ngày sinh</label>
              <input type="date" value={dob} onChange={e => setDob(e.target.value)} className="w-full px-4 py-3 border-2 border-blue-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg transition" />
            </div>
            <div className="w-full flex flex-col gap-2">
              <label className="block font-semibold text-gray-700">Email</label>
              <input value={user.email} disabled className="w-full px-4 py-3 border-2 border-blue-100 rounded-xl bg-gray-100 text-gray-500 text-lg" />
            </div>
            <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-bold shadow hover:scale-105 transition-all duration-200 text-lg">Lưu thay đổi</button>
            {success && <div className="text-green-600 font-semibold">Đã lưu thay đổi!</div>}
          </form>
        </div>
        {/* Lịch sử đơn hàng */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4 text-blue-700">Lịch sử mua hàng</h3>
          {orders.length === 0 ? (
            <div className="text-center text-gray-500 py-4">Bạn chưa có đơn hàng nào.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-2 border">Mã đơn</th>
                    <th className="p-2 border">Ngày đặt</th>
                    <th className="p-2 border">Tổng tiền</th>
                    <th className="p-2 border">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="p-2 border">#{o.id}</td>
                      <td className="p-2 border">{o.date}</td>
                      <td className="p-2 border">{o.total?.toLocaleString()}₫</td>
                      <td className="p-2 border">{o.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default Profile; 