import { createContext, useReducer, useContext } from "react";

const AuthContext = createContext();

const initialUser = JSON.parse(localStorage.getItem("user")) || null;
const initialWishlist = JSON.parse(localStorage.getItem("wishlist")) || {};

const authReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN":
      localStorage.setItem("user", JSON.stringify(action.payload));
      return { ...state, user: action.payload };
    case "LOGOUT":
      localStorage.removeItem("user");
      return { ...state, user: null };
    case "REGISTER":
      localStorage.setItem("user", JSON.stringify(action.payload));
      return { ...state, user: action.payload };
    case "SET_WISHLIST": {
      const { email, wishlist } = action.payload;
      const all = JSON.parse(localStorage.getItem("wishlist")) || {};
      all[email] = wishlist;
      localStorage.setItem("wishlist", JSON.stringify(all));
      return { ...state, wishlist: wishlist };
    }
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    user: initialUser,
    wishlist: initialUser ? (initialWishlist[initialUser.email] || []) : [],
  });
  return (
    <AuthContext.Provider value={{ state, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
};
export const useAuth = () => useContext(AuthContext); 