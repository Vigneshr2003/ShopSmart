import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { RequireAdmin } from "./components/RequireAdmin";
import { AuthProvider } from "./context/AuthContext";
import { Login } from "./pages/Login";

const AdminLayout = lazy(() =>
  import("./components/AdminLayout").then((m) => ({ default: m.AdminLayout })),
);
const Inventory = lazy(() =>
  import("./pages/Inventory").then((m) => ({ default: m.Inventory })),
);
const OrderDetail = lazy(() =>
  import("./pages/OrderDetail").then((m) => ({ default: m.OrderDetail })),
);
const Orders = lazy(() =>
  import("./pages/Orders").then((m) => ({ default: m.Orders })),
);
const Overview = lazy(() =>
  import("./pages/Overview").then((m) => ({ default: m.Overview })),
);
const Payments = lazy(() =>
  import("./pages/Payments").then((m) => ({ default: m.Payments })),
);
const ProductForm = lazy(() =>
  import("./pages/ProductForm").then((m) => ({ default: m.ProductForm })),
);
const Products = lazy(() =>
  import("./pages/Products").then((m) => ({ default: m.Products })),
);
const Users = lazy(() =>
  import("./pages/Users").then((m) => ({ default: m.Users })),
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense
          fallback={
            <div className="flex min-h-svh items-center justify-center bg-ivory">
              <p className="label-caps text-muted">Loading admin page...</p>
            </div>
          }
        >
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              element={
                <RequireAdmin>
                  <AdminLayout />
                </RequireAdmin>
              }
            >
              <Route index element={<Overview />} />
              <Route path="products" element={<Products />} />
              <Route path="products/new" element={<ProductForm />} />
              <Route path="products/:id/edit" element={<ProductForm />} />
              <Route path="orders" element={<Orders />} />
              <Route path="orders/:id" element={<OrderDetail />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="users" element={<Users />} />
              <Route path="payments" element={<Payments />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
