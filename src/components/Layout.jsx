import React, { useState } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";
import {
  Home,
  ShoppingBag,
  Users,
  Package,
  BarChart3,
  User,
  History,
  Map,
  Store,
  UtensilsCrossed,
  ShoppingCart,
  Heart,
  Menu,
  X,
  LogOut,
  Bell
} from "lucide-react"; //firebase

const Layout = ({ userType }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = {
    restaurant: [
      { path: "/restaurant/dashboard", icon: Home, label: "Dashboard", color: "text-blue-600" },
      { path: "/restaurant/orders", icon: Package, label: "จัดการออเดอร์", color: "text-orange-600" },
      { path: "/restaurant/menu", icon: UtensilsCrossed, label: "จัดการเมนู", color: "text-green-600" },
      { path: "/restaurant/sales", icon: BarChart3, label: "รายงานยอดขาย", color: "text-pink-600" }
    ],
    rider: [
      { path: "/rider/dashboard", icon: Home, label: "งานของฉัน", color: "text-blue-600" },
      { path: "/rider/history", icon: History, label: "ประวัติการส่ง", color: "text-green-600" },
      { path: "/rider/profile", icon: User, label: "โปรไฟล์", color: "text-purple-600" }
    ],
    customer: [
      { path: "/customer/restaurants", icon: Store, label: "ร้านค้า", color: "text-orange-600" },
      { path: "/customer/cart", icon: ShoppingCart, label: "ตะกร้า", color: "text-green-600" },
      { path: "/customer/orders", icon: Package, label: "ออเดอร์ของฉัน", color: "text-blue-600" },
      { path: "/customer/history", icon: History, label: "ประวัติ", color: "text-purple-600" },
      { path: "/customer/profile", icon: User, label: "โปรไฟล์", color: "text-pink-600" }
    ]
  };

  const userTypeConfig = {
    restaurant: {
      title: "ระบบจัดการร้านค้า",
      gradient: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50"
    },
    rider: {
      title: "ระบบไรเดอร์",
      gradient: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50"
    },
    customer: {
      title: "สั่งอาหารออนไลน์",
      gradient: "from-green-500 to-green-600",
      bgColor: "bg-green-50"
    }
  };

  const currentConfig = userTypeConfig[userType];
  const currentMenuItems = menuItems[userType] || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white shadow-sm border-b">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="font-bold text-lg">{currentConfig.title}</h1>
          <div className="flex items-center space-x-2">
            <button className="p-2 rounded-lg hover:bg-gray-100">
              <Bell className="w-5 h-5" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-gray-100 text-red-600"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white shadow-xl border-r border-gray-200
          transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
          transition-transform duration-300 ease-in-out
        `}>
          {/* Header */}
          <div className={`p-6 bg-gradient-to-r ${currentConfig.gradient} text-white`}>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-bold text-lg">{currentConfig.title}</h1>
                {user && (
                  <p className="text-sm opacity-90 mt-1">
                    {user.name || user.username || user.email}
                  </p>
                )}
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-1 rounded hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {currentMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200
                    ${isActive 
                      ? `${currentConfig.bgColor} ${item.color} bg-opacity-20 font-medium shadow-sm`
                      : "text-gray-600 hover:bg-gray-100"
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 ${isActive ? item.color : "text-gray-500"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom User Menu */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className={`w-10 h-10 bg-gradient-to-br ${currentConfig.gradient} rounded-full flex items-center justify-center text-white font-bold`}>
                {user?.name?.[0] || user?.username?.[0] || user?.email?.[0] || "U"}
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm text-gray-800">
                  {user?.name || user?.username || "ผู้ใช้"}
                </p>
                <p className="text-xs text-gray-500 capitalize">{userType}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-screen">
          {/* Desktop Header */}
          <div className="hidden lg:block bg-white shadow-sm border-b">
            <div className="px-8 py-4 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  {currentMenuItems.find(item => location.pathname === item.path)?.label || "Dashboard"}
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  {new Date().toLocaleDateString('th-TH', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <button className="p-2 rounded-lg hover:bg-gray-100 relative">
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
                </button>
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 bg-gradient-to-br ${currentConfig.gradient} rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                    {user?.name?.[0] || user?.username?.[0] || user?.email?.[0] || "U"}
                  </div>
                  <div>
                    <p className="font-medium text-sm">
                      {user?.name || user?.username || "ผู้ใช้"}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">{userType}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Page Content */}
          <div className="p-4 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;