import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import { fetchProducts } from "../api/productApi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const SaleNotificationManager = ({ children }) => {
  const { state: authState } = useAuth();
  const { user, wishlist = [] } = authState;
  const [saleNotiCount, setSaleNotiCount] = useState(0);

  useEffect(() => {
    if (!user || !wishlist.length) return;
    fetchProducts().then((products) => {
      const oldPrices = JSON.parse(localStorage.getItem("wishlistPrices") || "{}") || {};
      let saleCount = 0;
      let saleProducts = [];
      wishlist.forEach((id) => {
        const prod = products.find((p) => p.id === id);
        if (!prod) return;
        const old = oldPrices[id];
        if (old && prod.price < old) {
          saleCount++;
          saleProducts.push(prod.title);
        }
        oldPrices[id] = prod.price;
      });
      setSaleNotiCount(saleCount);
      localStorage.setItem("wishlistPrices", JSON.stringify(oldPrices));
      if (saleCount > 0) {
        toast.info(`Có ${saleCount} sản phẩm yêu thích đang giảm giá: ${saleProducts.join(", ")}`);
      }
    });
  }, [user, JSON.stringify(wishlist)]);

  return <>
    <ToastContainer position="top-right" autoClose={2000} hideProgressBar theme="colored" />
    {children(saleNotiCount)}
  </>;
};
export default SaleNotificationManager; 