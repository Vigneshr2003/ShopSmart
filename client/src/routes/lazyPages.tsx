import { Suspense, lazy } from "react";
import type { ReactNode } from "react";

// Keep Home eager for fast first load; lazy-load interior routes to shrink the main bundle.
export const About = lazy(() =>
  import("../pages/About").then((m) => ({ default: m.About })),
);
export const Account = lazy(() =>
  import("../pages/Account").then((m) => ({ default: m.Account })),
);
const loadAuthPage = () =>
  import("../pages/Auth").then((m) => ({ default: m.Auth }));

export const Auth = lazy(loadAuthPage);
export const preloadAuthPage = () => loadAuthPage();
export const Cart = lazy(() =>
  import("../pages/Cart").then((m) => ({ default: m.Cart })),
);
export const CategoryListing = lazy(() =>
  import("../pages/CategoryListing").then((m) => ({
    default: m.CategoryListing,
  })),
);
export const Checkout = lazy(() =>
  import("../pages/Checkout").then((m) => ({ default: m.Checkout })),
);
export const Contact = lazy(() =>
  import("../pages/Contact").then((m) => ({ default: m.Contact })),
);
export const FAQ = lazy(() =>
  import("../pages/FAQ").then((m) => ({ default: m.FAQ })),
);
export const Men = lazy(() =>
  import("../pages/Men").then((m) => ({ default: m.Men })),
);
export const NotFound = lazy(() =>
  import("../pages/NotFound").then((m) => ({ default: m.NotFound })),
);
export const OrderDetail = lazy(() =>
  import("../pages/OrderDetail").then((m) => ({ default: m.OrderDetail })),
);
export const Orders = lazy(() =>
  import("../pages/Orders").then((m) => ({ default: m.Orders })),
);
export const ProductDetail = lazy(() =>
  import("../pages/ProductDetail").then((m) => ({ default: m.ProductDetail })),
);
export const Search = lazy(() =>
  import("../pages/Search").then((m) => ({ default: m.Search })),
);
export const Wishlist = lazy(() =>
  import("../pages/Wishlist").then((m) => ({ default: m.Wishlist })),
);
export const Women = lazy(() =>
  import("../pages/Women").then((m) => ({ default: m.Women })),
);

function RouteFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="flex min-h-[50svh] items-center justify-center bg-ivory"
    >
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-olive motion-reduce:animate-none" />
    </div>
  );
}

export function LazyRoute({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>;
}
