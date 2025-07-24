import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const { dispatch } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "", role: "user" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!values.name || !values.email || !values.password) {
      setError("Vui lòng nhập đầy đủ thông tin!");
      return;
    }
    dispatch({ type: "REGISTER", payload: values });
    navigate("/");
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100 py-8">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center border border-blue-100">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-full p-4 mb-4 shadow-lg">
          <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8z" /></svg>
        </div>
        <h2 className="text-3xl font-extrabold mb-6 text-blue-700 tracking-tight">Đăng ký</h2>
        <form onSubmit={handleSubmit} className="w-full space-y-6">
          <div className="relative">
            <input name="name" value={values.name} onChange={handleChange} className="w-full border-2 border-blue-100 rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg transition" placeholder="Tên hiển thị" />
            <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-blue-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8z" /></svg>
          </div>
          <div className="relative">
            <input name="email" value={values.email} onChange={handleChange} className="w-full border-2 border-blue-100 rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg transition" placeholder="Email" />
            <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-blue-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 12H8m8 0a4 4 0 11-8 0 4 4 0 018 0zm0 0v1a4 4 0 01-4 4H8a4 4 0 01-4-4v-1" /></svg>
          </div>
          <div className="relative">
            <input name="password" type="password" value={values.password} onChange={handleChange} className="w-full border-2 border-blue-100 rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg transition" placeholder="Mật khẩu" />
            <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-blue-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0-1.104-.896-2-2-2s-2 .896-2 2m4 0c0-1.104.896-2 2-2s2 .896 2 2m-6 0v2a2 2 0 002 2h0a2 2 0 002-2v-2" /></svg>
          </div>
          {error && <div className="text-red-500 text-sm text-center">{error}</div>}
          <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-bold shadow hover:scale-105 transition-all duration-200 text-lg">Đăng ký</button>
        </form>
      </div>
    </div>
  );
};
export default Register; 