import { createBrowserRouter } from "react-router-dom";
import { RequireAuth } from "../components/auth/RequireAuth";
import { MainLayout } from "../layouts/MainLayout";
import { About } from "../pages/About";
import { Account } from "../pages/Account";
import { Auth } from "../pages/Auth";
import { Cart } from "../pages/Cart";
import { CategoryListing } from "../pages/CategoryListing";
import { Checkout } from "../pages/Checkout";
import { Contact } from "../pages/Contact";
import { FAQ } from "../pages/FAQ";
import { Home } from "../pages/Home";
import { Men } from "../pages/Men";
import { NotFound } from "../pages/NotFound";
import { OrderDetail } from "../pages/OrderDetail";
import { Orders } from "../pages/Orders";
import { ProductDetail } from "../pages/ProductDetail";
import { Search } from "../pages/Search";
import { Wishlist } from "../pages/Wishlist";
import { Women } from "../pages/Women";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "men", element: <Men /> },
      { path: "men/:category", element: <CategoryListing department="men" /> },
      {
        path: "men/:category/:subcategory",
        element: <CategoryListing department="men" />,
      },
      { path: "women", element: <Women /> },
      {
        path: "women/:category",
        element: <CategoryListing department="women" />,
      },
      {
        path: "women/:category/:subcategory",
        element: <CategoryListing department="women" />,
      },
      { path: "about", element: <About /> },
      { path: "contact", element: <Contact /> },
      { path: "faq", element: <FAQ /> },
      { path: "search", element: <Search /> },
      { path: "cart", element: <Cart /> },
      {
        path: "checkout",
        element: (
          <RequireAuth>
            <Checkout />
          </RequireAuth>
        ),
      },
      { path: "login", element: <Auth /> },
      {
        path: "account",
        element: (
          <RequireAuth>
            <Account />
          </RequireAuth>
        ),
      },
      {
        path: "orders",
        element: (
          <RequireAuth>
            <Orders />
          </RequireAuth>
        ),
      },
      {
        path: "orders/:orderId",
        element: (
          <RequireAuth>
            <OrderDetail />
          </RequireAuth>
        ),
      },
      {
        path: "wishlist",
        element: (
          <RequireAuth>
            <Wishlist />
          </RequireAuth>
        ),
      },
      { path: "products/:slug", element: <ProductDetail /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);
