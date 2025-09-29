// src/App.jsx
import React, { Suspense } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useParams,
} from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import { CartProvider } from "./context/CartContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";

// Restaurant Pages
import Dashboard from "./pages/restaurant/Dashboard";
import Orders from "./pages/restaurant/Orders";
import Menu from "./pages/restaurant/Menu";
import Riders from "./pages/restaurant/Riders";
import Sales from "./pages/restaurant/Sales";

// Rider Pages
import RiderDashboard from "./pages/rider/RiderDashboard";
import OrderDetails from "./pages/rider/OrderDetails";
import DeliveryMap from "./pages/rider/DeliveryMap";
import History from "./pages/rider/History";
import ProfileRider from "./pages/rider/Profile";

// Customer Pages - ใช้ import ปกติแทน lazy loading
import RestaurantList from "./pages/customer/RestaurantList";
import RestaurantMenu from "./pages/customer/RestaurantMenu";
import RestaurantDetail from "./pages/customer/RestaurantDetail";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import MyOrders from "./pages/customer/MyOrders";
import OrderTracking from "./pages/customer/OrderTracking";
import OrderHistory from "./pages/customer/OrderHistory";
import ProfileCustomer from "./pages/customer/Profile";

// Error และ Loading components
import ErrorPage from "./components/ErrorPage";
import LoadingPage from "./components/LoadingPage";
import NotFound from "./components/NotFound";

/** --------- Redirect helpers for legacy paths ---------- */
// /customer/restaurant/:restaurantId  (old)  -> /customer/restaurants/:rid/menu
function ToMenuFromOldSingular() {
  const { restaurantId } = useParams();
  return (
    <Navigate
      to={`/customer/restaurants/${restaurantId}/menu`}
      replace
    />
  );
}

// /customer/restaurant/:restaurantId/menu (old) -> /customer/restaurants/:rid/menu
function ToMenuFromOldSingularWithMenu() {
  const { restaurantId } = useParams();
  return (
    <Navigate
      to={`/customer/restaurants/${restaurantId}/menu`}
      replace
    />
  );
}

// /customer/restaurants/:restaurantId (old param name) -> /customer/restaurants/:rid/menu
function ToMenuFromOldPluralNoMenu() {
  const { restaurantId } = useParams();
  return (
    <Navigate
      to={`/customer/restaurants/${restaurantId}/menu`}
      replace
    />
  );
}

// เพิ่ม: Error Boundary Component ที่ปรับปรุงแล้ว
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App Error Boundary:', error, errorInfo);
    this.setState({ errorInfo });
    
    // อาจส่ง error ไปยัง logging service ได้ที่นี่
    // เช่น Sentry, LogRocket เป็นต้น
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="max-w-md w-full text-center bg-white rounded-2xl shadow-lg p-8">
            <div className="text-6xl mb-4">😞</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              เกิดข้อผิดพลาด
            </h1>
            <p className="text-gray-600 mb-6">
              ขออภัย เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง
            </p>
            
            {/* แสดง error details ใน development mode */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="text-left mb-4 p-4 bg-red-50 rounded-lg">
                <summary className="font-medium text-red-800 cursor-pointer">
                  รายละเอียดข้อผิดพลาด (Developer)
                </summary>
                <pre className="mt-2 text-xs text-red-700 overflow-auto">
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
            
            <div className="space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                รีเฟรชหน้า
              </button>
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null, errorInfo: null });
                  window.location.href = '/customer/restaurants';
                }}
                className="w-full bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                กลับหน้าหลัก
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/** ----------------------------------------------------------- */

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <Router>
            <div className="min-h-screen bg-gray-50 font-thai">
              <Routes>
                  {/* Public Login */}
                  <Route path="/login" element={<Login />} />

                  {/* Public Routes สำหรับ Error Pages */}
                  <Route path="/error" element={<ErrorPage />} />
                  <Route path="/loading" element={<LoadingPage />} />

                  {/* Restaurant Routes */}
                  <Route
                    path="/restaurant/*"
                    element={
                      <ProtectedRoute userType="restaurant">
                        <Layout userType="restaurant" />
                      </ProtectedRoute>
                    }
                  >
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="menu" element={<Menu />} />
                    <Route path="riders" element={<Riders />} />
                    <Route path="sales" element={<Sales />} />
                    <Route
                      index
                      element={<Navigate to="/restaurant/dashboard" replace />}
                    />
                  </Route>

                  {/* Rider Routes */}
                  <Route
                    path="/rider/*"
                    element={
                      <ProtectedRoute userType="rider">
                        <Layout userType="rider" />
                      </ProtectedRoute>
                    }
                  >
                    <Route path="dashboard" element={<RiderDashboard />} />
                    <Route path="order/:id" element={<OrderDetails />} />
                    <Route path="map/:id" element={<DeliveryMap />} />
                    <Route path="history" element={<History />} />
                    <Route path="profile" element={<ProfileRider />} />
                    <Route
                      index
                      element={<Navigate to="/rider/dashboard" replace />}
                    />
                  </Route>

                  {/* Customer Routes */}
                  <Route path="/customer/*" element={<Layout userType="customer" />}>
                    {/* Browse ร้าน (public) - ให้ทุกคนเข้าได้โดยไม่ต้องล็อกอิน */}
                    <Route
                      path="restaurants"
                      element={<RestaurantList />}
                    />

                    {/* เมนูร้าน (public) — ให้ทุกคนดูได้ แต่สั่งอาหารต้องล็อกอิน */}
                    <Route
                      path="restaurants/:rid/menu"
                      element={<RestaurantMenu />}
                    />

                    {/* รายละเอียดร้าน (public) */}
                    <Route
                      path="restaurants/:rid/details"
                      element={<RestaurantDetail />}
                    />

                    {/* ตะกร้า (public) - ให้ดูได้ แต่ checkout ต้องล็อกอิน */}
                    <Route
                      path="cart"
                      element={<Cart />}
                    />

                    {/* ส่วนที่ต้องล็อกอิน (customer) */}
                    <Route
                      path="checkout"
                      element={
                        <ProtectedRoute userType="customer">
                          <Checkout />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="orders"
                      element={
                        <ProtectedRoute userType="customer">
                          <MyOrders />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="tracking/:id"
                      element={
                        <ProtectedRoute userType="customer">
                          <OrderTracking />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="history"
                      element={
                        <ProtectedRoute userType="customer">
                          <OrderHistory />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="profile"
                      element={
                        <ProtectedRoute userType="customer">
                          <ProfileCustomer />
                        </ProtectedRoute>
                      }
                    />

                    {/* default ของ /customer */}
                    <Route
                      index
                      element={<Navigate to="/customer/restaurants" replace />}
                    />
                  </Route>

                  {/* ---------- Legacy redirects (เข้ากันได้ย้อนหลัง) ---------- */}
                  <Route
                    path="/customer/restaurant/:restaurantId"
                    element={<ToMenuFromOldSingular />}
                  />
                  <Route
                    path="/customer/restaurant/:restaurantId/menu"
                    element={<ToMenuFromOldSingularWithMenu />}
                  />
                  <Route
                    path="/customer/restaurants/:restaurantId"
                    element={<ToMenuFromOldPluralNoMenu />}
                  />
                  {/* --------------------------------------------------------- */}

                  {/* Root redirects for backward compatibility */}
                  <Route
                    path="/dashboard"
                    element={<Navigate to="/restaurant/dashboard" replace />}
                  />
                  <Route
                    path="/orders"
                    element={<Navigate to="/restaurant/orders" replace />}
                  />
                  <Route
                    path="/menu"
                    element={<Navigate to="/restaurant/menu" replace />}
                  />
                  <Route
                    path="/riders"
                    element={<Navigate to="/restaurant/riders" replace />}
                  />
                  <Route
                    path="/sales"
                    element={<Navigate to="/restaurant/sales" replace />}
                  />

                  {/* Default route - redirect to customer restaurants */}
                  <Route
                    path="/"
                    element={<Navigate to="/customer/restaurants" replace />}
                  />
                  
                  {/* 404 Not Found Route */}
                  <Route
                    path="*"
                    element={<NotFound />}
                  />
                </Routes>
            </div>
          </Router>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;