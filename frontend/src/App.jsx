import { useEffect, useState } from "react";
import Home from "./pages/Home";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import { Routes, Route, Navigate } from "react-router-dom";

import AllBooks from "./pages/AllBooks";
import AboutUs from "./pages/AboutUs";
import LogIn from "./pages/LogIn";
import SignUp from "./pages/SignUp";
import Cart from "./pages/Cart";
import Profile from "./pages/Profile";

import Favourites from "./components/Profile/Favourites";
import UserOrderHistory from "./components/Profile/UserOrderHistory";
import Settings from "./components/Profile/Settings";
import AllOrders from "./components/Profile/AllOrders";
import ViewBookDetails from "./components/ViewBookDetails/ViewBookDetails";
import { useDispatch, useSelector } from "react-redux";
import { authActions } from "./store/auth";
import AddBook from "./pages/AddBook";
import UpdateBook from "./pages/UpdateBook";
import ZoiieeChat from "./components/ZoiieeChat/ZoiieeChat";
import api from "./utils/api";

const App = () => {
  const dispatch = useDispatch();
  const { role, isLoggedIn } = useSelector((state) => state.auth);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      const id = localStorage.getItem("id");
      const token = localStorage.getItem("token");
      if (!id || !token) {
        localStorage.removeItem("id");
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        if (active) setAuthReady(true);
        return;
      }

      try {
        const response = await api.get("/api/v1/get-user-information", {
          headers: { id, authorization: `Bearer ${token}` },
        });
        const user = response.data;
        if (user?._id !== id || !["user", "admin"].includes(user.role)) {
          throw new Error("Session account could not be verified");
        }
        localStorage.setItem("role", user.role);
        if (active) {
          dispatch(authActions.login());
          dispatch(authActions.changeRole(user.role));
        }
      } catch (error) {
        const status = error.response?.status;
        console.warn("Saved session could not be verified.", status || error.message);
        if (status === 401 || status === 403) {
          localStorage.removeItem("id");
          localStorage.removeItem("token");
        }
        localStorage.removeItem("role");
        if (active) {
          dispatch(authActions.logout());
          dispatch(authActions.changeRole("user"));
        }
      } finally {
        if (active) setAuthReady(true);
      }
    };

    restoreSession();
    return () => { active = false; };
  }, [dispatch]);

 return (
    <div>
        <Navbar />
        <Routes>
            <Route exact path="/" element={<Home />} />
            <Route path="/about-us" element={<AboutUs />} />
            <Route path="/all-books" element={<AllBooks />} />
            <Route path="/cart" element={!authReady ? <div className="min-h-[60vh] flex items-center justify-center">Checking your session…</div> : isLoggedIn ? <Cart /> : <Navigate to="/login" replace />} />
            <Route path="/profile" element={!authReady ? <div className="min-h-[60vh] flex items-center justify-center">Checking your session…</div> : isLoggedIn ? <Profile /> : <Navigate to="/login" replace />}>
              {role === "user" ? (
                <Route index element={<Favourites />} />
              ) : (
                <Route index element={<AllOrders />} />
              )}
              {role === "admin" && (
                <Route path="add-book" element={<AddBook />} />
              )}

              <Route path="orderHistory" element={<UserOrderHistory />} />
              <Route path="settings" element={<Settings />} />

            </Route>
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<LogIn />} />
            <Route path="view-book-details/:id" element={<ViewBookDetails />} />
            <Route path="/update-book/:id" element={!authReady ? <div className="min-h-[60vh] flex items-center justify-center">Checking your session…</div> : isLoggedIn && role === "admin" ? <UpdateBook /> : <Navigate to="/" replace />} />
            <Route path="/admin/add-book" element={!authReady ? <div className="min-h-[60vh] flex items-center justify-center">Checking your session…</div> : isLoggedIn && role === "admin" ? <AddBook /> : <Navigate to="/" replace />} />
        </Routes>
        <Footer />
        <ZoiieeChat />
    </div>
);
};

export default App;
