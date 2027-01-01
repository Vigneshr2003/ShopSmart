import { createBrowserRouter } from "react-router-dom";
import { RequireAuth } from "../components/auth/RequireAuth";
import { MainLayout } from "../layouts/MainLayout";
import { Auth } from "../pages/Auth";
import { Home } from "../pages/Home";
import {
  About,
  Account,
  Cart,
  CategoryListing,
  Checkout,
  Contact,
  FAQ,
  LazyRoute,
  Men,
  NotFound,
  OrderDetail,
  Orders,
  ProductDetail,
  Search,
  Wishlist,
  Women,
} from "./lazyPages";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      {
        path: "men",
        element: (
          <LazyRoute>
            <Men />
          </LazyRoute>
        ),
      },
      {
        path: "men/:category",
        element: (
          <LazyRoute>
            <CategoryListing department="men" />
          </LazyRoute>
        ),
      },
      {
        path: "men/:category/:subcategory",
        element: (
          <LazyRoute>
            <CategoryListing department="men" />
          </LazyRoute>
        ),
      },
      {
        path: "women",
        element: (
          <LazyRoute>
            <Women />
          </LazyRoute>
        ),
      },
      {
        path: "women/:category",
        element: (
          <LazyRoute>
            <CategoryListing department="women" />
          </LazyRoute>
        ),
      },
      {
        path: "women/:category/:subcategory",
        element: (
          <LazyRoute>
            <CategoryListing department="women" />
          </LazyRoute>
        ),
      },
      {
        path: "about",
        element: (
          <LazyRoute>
            <About />
          </LazyRoute>
        ),
      },
      {
        path: "contact",
        element: (
          <LazyRoute>
            <Contact />
          </LazyRoute>
        ),
      },
      {
        path: "faq",
        element: (
          <LazyRoute>
            <FAQ />
          </LazyRoute>
        ),
      },
      {
        path: "search",
        element: (
          <LazyRoute>
            <Search />
          </LazyRoute>
        ),
      },
      {
        path: "cart",
        element: (
          <LazyRoute>
            <Cart />
          </LazyRoute>
        ),
      },
      {
        path: "checkout",
        element: (
          <LazyRoute>
            <RequireAuth>
              <Checkout />
            </RequireAuth>
          </LazyRoute>
        ),
      },
      {
        path: "login",
        element: (
          <LazyRoute>
            <Auth />
          </LazyRoute>
        ),
      },
      {
        path: "account",
        element: (
          <LazyRoute>
            <RequireAuth>
              <Account />
            </RequireAuth>
          </LazyRoute>
        ),
      },
      {
        path: "orders",
        element: (
          <LazyRoute>
            <RequireAuth>
              <Orders />
            </RequireAuth>
          </LazyRoute>
        ),
      },
      {
        path: "orders/:orderId",
        element: (
          <LazyRoute>
            <RequireAuth>
              <OrderDetail />
            </RequireAuth>
          </LazyRoute>
        ),
      },
      {
        path: "wishlist",
        element: (
          <LazyRoute>
            <RequireAuth>
              <Wishlist />
            </RequireAuth>
          </LazyRoute>
        ),
      },
      {
        path: "products/:slug",
        element: (
          <LazyRoute>
            <ProductDetail />
          </LazyRoute>
        ),
      },
    ],
  },
  {
    path: "*",
    element: (
      <LazyRoute>
        <NotFound />
      </LazyRoute>
    ),
  },
]);
