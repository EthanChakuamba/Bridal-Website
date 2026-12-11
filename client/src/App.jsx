import { useEffect, useState } from "react";
import { useRouter, matchRoute } from "./utils/router.js";
import { useCart } from "./context/CartContext.jsx";
import Navbar from "./components/Navbar.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import Footer from "./components/Footer.jsx";
import { useAuth } from "./context/AuthContext.jsx";

import Home from "./pages/storefront/Home.jsx";
import BridalCollection from "./pages/storefront/BridalCollection.jsx";
import CasualCollection from "./pages/storefront/CasualCollection.jsx";
import ProductDetail from "./pages/storefront/ProductDetail.jsx";
import Checkout from "./pages/storefront/Checkout.jsx";
import OrderConfirmation from "./pages/storefront/OrderConfirmation.jsx";
import OrderTracker from "./pages/storefront/OrderTracker.jsx";

import AdminApp from "./pages/admin/AdminApp.jsx";

export default function App() {
  const { path, navigate } = useRouter();
  const { setDrawerOpen } = useCart();
  const { admin } = useAuth();

  // Close the cart drawer on route change.
  useEffect(() => {
    setDrawerOpen(false);
  }, [path, setDrawerOpen]);

  // Admin section has its own full-screen layout (no storefront chrome).
  if (path.startsWith("/admin")) {
    return <AdminApp path={path} navigate={navigate} />;
  }

  // Storefront routing.
  let page;
  const detail = matchRoute("/product/:id", path);
  const confirm = matchRoute("/order/:orderNumber", path);

  if (path === "/" ) page = <Home navigate={navigate} />;
  else if (path === "/bridal") page = <BridalCollection navigate={navigate} />;
  else if (path === "/casual") page = <CasualCollection navigate={navigate} />;
  else if (detail) page = <ProductDetail productId={detail.id} navigate={navigate} />;
  else if (path === "/checkout") page = <Checkout navigate={navigate} />;
  else if (confirm) page = <OrderConfirmation orderNumber={confirm.orderNumber} navigate={navigate} />;
  else if (path === "/track") page = <OrderTracker navigate={navigate} />;
  else
    page = (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <p className="eyebrow mb-2">404</p>
        <h1 className="font-serif text-4xl text-ink">Page not found</h1>
        <p className="text-taupe-500 mt-2">The page you're looking for has wandered off.</p>
        <button onClick={() => navigate("/")} className="btn-primary mt-6">
          Return home
        </button>
      </div>
    );

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar navigate={navigate} path={path} />
      <CartDrawer navigate={navigate} />
      <main className="flex-1">{page}</main>
      <Footer navigate={navigate} />
    </div>
  );
}
