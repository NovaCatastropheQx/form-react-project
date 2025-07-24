import { useState, useRef } from "react";
import { fetchProducts } from "../api/productApi";
import { useCart } from "../context/CartContext";

const CATEGORY_MAP = [
  { vi: ["áo", "quần", "áo thun", "áo sơ mi", "quần jean", "quần tây"], cat: ["men's clothing", "women's clothing"] },
  { vi: ["đồng hồ", "nhẫn", "trang sức"], cat: ["jewelery"] },
  { vi: ["điện tử", "điện thoại", "laptop", "tai nghe"], cat: ["electronics"] },
  { vi: ["giày", "giày sneaker", "giày thể thao"], cat: ["men's clothing", "women's clothing"] },
];
const KEYWORD_MAP = [
  { vi: ["áo", "áo thun", "áo sơ mi", "áo khoác"], en: ["shirt", "t-shirt", "clothing", "jacket"] },
  { vi: ["quần", "quần jean", "quần tây"], en: ["pants", "jeans", "trousers"] },
  { vi: ["giày", "giày sneaker", "giày thể thao"], en: ["shoes", "sneaker", "footwear"] },
  { vi: ["tai nghe"], en: ["headphone", "earphone"] },
  { vi: ["điện tử", "điện thoại", "laptop"], en: ["electronics", "phone", "laptop"] },
  { vi: ["đồng hồ"], en: ["watch"] },
  { vi: ["nhẫn", "trang sức"], en: ["ring", "jewel", "jewelry"] },
];

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { from: "bot", text: "Xin chào! Bạn muốn tìm sản phẩm gì? Hãy nhập từ khóa hoặc mô tả (ví dụ: 'áo thun', 'giày dưới 500k', 'tai nghe bluetooth', ...)." },
  ]);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const { dispatch } = useCart();
  const chatRef = useRef(null);

  const mapCategory = (text) => {
    let lower = text.toLowerCase();
    let cats = [];
    CATEGORY_MAP.forEach(({ vi, cat }) => {
      if (vi.some((kw) => lower.includes(kw))) {
        cats = cats.concat(cat);
      }
    });
    return cats;
  };
  const mapKeyword = (text) => {
    let lower = text.toLowerCase();
    let mapped = [lower];
    KEYWORD_MAP.forEach(({ vi, en }) => {
      if (vi.some((kw) => lower.includes(kw))) {
        mapped = mapped.concat(en);
      }
    });
    return mapped;
  };

  // Trả lời cứng cho các câu hỏi phổ biến về shop
  const FAQ_ANSWERS = [
    { q: ["giao hàng", "ship", "vận chuyển"], a: "Shop giao hàng toàn quốc qua các đơn vị vận chuyển uy tín. Thời gian giao hàng từ 2-5 ngày làm việc." },
    { q: ["đổi trả", "bảo hành", "trả hàng"], a: "Bạn có thể đổi trả sản phẩm trong 7 ngày nếu có lỗi từ nhà sản xuất hoặc không đúng mô tả." },
    { q: ["thanh toán", "trả tiền", "payment"], a: "Shop hỗ trợ thanh toán khi nhận hàng (COD) hoặc chuyển khoản ngân hàng." },
    { q: ["liên hệ", "hỗ trợ", "tư vấn", "hotline"], a: "Bạn có thể liên hệ hotline 0123.456.789 hoặc chat trực tiếp trên website để được hỗ trợ." },
    { q: ["khuyến mãi", "giảm giá", "voucher", "mã giảm"], a: "Shop thường xuyên có chương trình khuyến mãi, bạn hãy theo dõi trang chủ hoặc đăng ký nhận tin để không bỏ lỡ!" },
    { q: ["giờ mở cửa", "làm việc", "mấy giờ"], a: "Shop online phục vụ 24/7, bạn có thể đặt hàng bất cứ lúc nào!" },
  ];

  // Thêm hàm gọi AI HuggingFace miễn phí
  const askAI = async (question) => {
    try {
      const res = await fetch("https://api-inference.huggingface.co/models/facebook/blenderbot-400M-distill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs: question })
      });
      const data = await res.json();
      if (data && data.generated_text) return data.generated_text;
      if (Array.isArray(data) && data[0]?.generated_text) return data[0].generated_text;
      return "Xin lỗi, tôi chưa hiểu ý bạn. Bạn thử hỏi lại nhé!";
    } catch {
      return "Xin lỗi, tôi chưa kết nối được AI. Bạn thử lại sau nhé!";
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = { from: "user", text: input };
    setMessages((msgs) => [...msgs, userMsg]);
    setInput("");
    setLoading(true);
    const all = await fetchProducts();
    let found = [];
    let lower = userMsg.text.toLowerCase();
    // Tìm theo giá
    const priceMatch = lower.match(/(dưới|<|<=|max|tối đa)\s*(\d+)/);
    // Tìm áo rẻ nhất
    if ((lower.includes("áo") || lower.includes("shirt") || lower.includes("clothing")) && (lower.includes("rẻ") || lower.includes("thấp nhất") || lower.includes("giá rẻ"))) {
      const shirts = all.filter((p) => ["shirt", "t-shirt", "clothing", "men's clothing", "women's clothing"].some(kw => p.title.toLowerCase().includes(kw) || p.category.toLowerCase().includes(kw)));
      if (shirts.length > 0) {
        const min = shirts.reduce((a, b) => (a.price < b.price ? a : b));
        setProducts([min]);
        setLoading(false);
        setMessages((msgs) => [
          ...msgs,
          { from: "bot", text: `Đây là áo rẻ nhất: ` },
        ]);
        setTimeout(() => {
          if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }, 200);
        return;
      }
    }
    if (priceMatch) {
      const max = parseInt(priceMatch[2]);
      found = all.filter((p) => p.price <= max);
    } else {
      // Ưu tiên tìm theo category
      const cats = mapCategory(lower);
      if (cats.length > 0) {
        found = all.filter((p) => cats.includes(p.category));
      } else {
        // Map từ khóa tiếng Việt sang tiếng Anh
        const keywords = mapKeyword(lower);
        found = all.filter((p) =>
          keywords.some((kw) =>
            p.title.toLowerCase().includes(kw) ||
            p.category.toLowerCase().includes(kw) ||
            (p.description && p.description.toLowerCase().includes(kw))
          )
        );
      }
    }
    setProducts(found);
    setLoading(false);
    if (found.length === 0) {
      // Trả lời cứng trước, nếu không khớp thì hỏi AI
      const faq = FAQ_ANSWERS.find(f => f.q.some(q => lower.includes(q)));
      if (faq) {
        setMessages((msgs) => [
          ...msgs,
          { from: "bot", text: faq.a },
        ]);
      } else {
        setMessages((msgs) => [
          ...msgs,
          { from: "bot", text: "Đang hỏi AI..." },
        ]);
        const aiReply = await askAI(userMsg.text);
        setMessages((msgs) => [
          ...msgs.slice(0, -1),
          { from: "bot", text: aiReply },
        ]);
      }
    } else {
      setMessages((msgs) => [
        ...msgs,
        { from: "bot", text: `Tìm thấy ${found.length} sản phẩm phù hợp:` },
      ]);
    }
    setTimeout(() => {
      if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }, 200);
  };

  const handleAddToCart = (p) => {
    dispatch({ type: "ADD_TO_CART", payload: p });
    setMessages((msgs) => [
      ...msgs,
      { from: "bot", text: `Đã thêm \"${p.title}\" vào giỏ hàng!` },
    ]);
  };

  return (
    <>
      {/* Nút mở chat */}
      <button
        className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg w-16 h-16 flex items-center justify-center text-3xl hover:scale-110 transition-all"
        onClick={() => setOpen((v) => !v)}
        aria-label="Chatbot"
      >
        💬
      </button>
      {/* Khung chat */}
      {open && (
        <div className="fixed bottom-28 right-6 w-80 max-w-[95vw] bg-white rounded-2xl shadow-2xl border border-blue-100 flex flex-col z-50 animate-fade-in">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <span className="font-bold text-blue-700 text-lg">MiniShop Chatbot</span>
            <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-red-500 text-xl">×</button>
          </div>
          <div ref={chatRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 h-80 bg-gradient-to-br from-blue-50 to-purple-50">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`rounded-xl px-4 py-2 max-w-[80%] ${msg.from === "user" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-800"}`}>{msg.text}</div>
              </div>
            ))}
            {/* Hiển thị sản phẩm nếu có */}
            {products.length > 0 && (
              <div className="space-y-3">
                {products.slice(0, 3).map((p) => (
                  <div key={p.id} className="bg-white border rounded-xl shadow flex items-center gap-3 p-2">
                    <img src={p.image} alt={p.title} className="w-14 h-14 object-contain rounded" />
                    <div className="flex-1">
                      <div className="font-semibold text-sm line-clamp-2">{p.title}</div>
                      <div className="text-blue-600 font-bold text-sm">{p.price.toLocaleString()}₫</div>
                    </div>
                    <button className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-xs" onClick={() => handleAddToCart(p)}>Thêm vào giỏ</button>
                  </div>
                ))}
              </div>
            )}
            {loading && <div className="text-center text-blue-600">Đang tìm sản phẩm...</div>}
          </div>
          <form onSubmit={handleSend} className="flex gap-2 p-3 border-t bg-white">
            <input
              className="flex-1 border rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Nhập từ khóa..."
              value={input}
              onChange={e => setInput(e.target.value)}
              autoFocus
            />
            <button type="submit" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-xl font-bold shadow hover:scale-105 transition-all">Gửi</button>
          </form>
        </div>
      )}
    </>
  );
};
export default Chatbot; 