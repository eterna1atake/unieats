import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { db } from "../../firebase";
import { useCart } from "../../context/CartContext";
import AddToCartButton from "../../components/AddToCartButton";
import {
  doc,
  onSnapshot,
  collection,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { 
  ArrowLeft, 
  ShoppingCart, 
  Store,
  Clock,
  Star,
  MapPin 
} from "lucide-react";

export default function RestaurantMenu() {
  const { rid } = useParams();
  const navigate = useNavigate();
  const { getTotalItems, getTotalPrice } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menus, setMenus] = useState([]);
  const [loadingRestaurant, setLoadingRestaurant] = useState(true);
  const [loadingMenus, setLoadingMenus] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!rid) {
      setError("ไม่พบ ID ร้านอาหารในเส้นทาง");
      setLoadingRestaurant(false);
      setLoadingMenus(false);
      return;
    }

    // 1) โหลดข้อมูล "ร้าน"
    const unsubRestaurant = onSnapshot(
      doc(db, "restaurants", rid),
      (snap) => {
        if (snap.exists()) {
          const restaurantData = { id: snap.id, ...snap.data() };
          setRestaurant(restaurantData);
          setError(null);
        } else {
          setRestaurant(null);
          setError("ไม่พบข้อมูลร้านอาหาร");
        }
        setLoadingRestaurant(false);
      },
      (err) => {
        setError("โหลดข้อมูลร้านผิดพลาด: " + err.message);
        setLoadingRestaurant(false);
      }
    );

    // 2) โหลด "เมนู" จาก subcollection restaurants/{rid}/menus
    const q = query(
      collection(db, "restaurants", rid, "menus"),
      where("available", "==", true),
      orderBy("createdAt", "desc")
    );

    const unsubMenus = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => {
          const menuData = { id: d.id, ...d.data() };
          
          // เพิ่มข้อมูลร้านเข้าไปในเมนู
          return {
            ...menuData,
            restaurantId: rid,
            restaurantName: restaurant?.restaurantName || restaurant?.username || 'ร้านอาหาร'
          };
        });
        setMenus(items);
        setLoadingMenus(false);
      },
      (err) => {
        setError("โหลดเมนูผิดพลาด: " + err.message);
        setLoadingMenus(false);
      }
    );

    return () => {
      unsubRestaurant();
      unsubMenus();
    };
  }, [rid, restaurant?.restaurantName, restaurant?.username]);

  const isLoading = loadingRestaurant || loadingMenus;
  const totalCartItems = getTotalItems();
  const totalCartPrice = getTotalPrice();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => navigate(-1)} 
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold">
                  {restaurant?.restaurantName || restaurant?.username || "เมนูอาหาร"}
                </h1>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Link to="/customer/restaurants" className="hover:text-green-600">
                    ร้านอาหาร
                  </Link>
                  <span>/</span>
                  <span>เมนู</span>
                </div>
              </div>
            </div>

            {/* Cart Button */}
            {totalCartItems > 0 && (
              <button
                onClick={() => navigate('/customer/cart')}
                className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <div className="relative">
                  <ShoppingCart className="w-5 h-5" />
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {totalCartItems}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <div className="text-sm">฿{totalCartPrice}</div>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Restaurant Info */}
        {restaurant && !loadingRestaurant && (
          <div className="bg-white rounded-2xl shadow-sm border p-6 mb-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  {restaurant.restaurantName || restaurant.username}
                </h2>
                {restaurant.description && (
                  <p className="text-gray-600 mb-3">{restaurant.description}</p>
                )}
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  {restaurant.rating && (
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span>{restaurant.rating}</span>
                    </div>
                  )}
                  {(restaurant.openTime && restaurant.closeTime) && (
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{restaurant.openTime} - {restaurant.closeTime}</span>
                    </div>
                  )}
                  {restaurant.address && (
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{restaurant.address}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  restaurant.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {restaurant.status === 'active' ? 'เปิดให้บริการ' : 'ปิดร้าน'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
                <div className="flex space-x-4">
                  <div className="w-24 h-24 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/4"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
            <div className="text-red-600 mb-4">{error}</div>
            <div className="space-x-4">
              <button 
                onClick={() => navigate(-1)}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                กลับ
              </button>
              <button 
                onClick={() => window.location.reload()}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                รีเฟรช
              </button>
            </div>
          </div>
        )}

        {/* Empty Menu State */}
        {!isLoading && !error && menus.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">ไม่มีเมนูอาหาร</h3>
            <p className="text-gray-600 mb-6">ร้านนี้ยังไม่ได้เพิ่มเมนูอาหาร หรือข้อมูลยังไม่ถูกอัปโหลด</p>
            <button 
              onClick={() => navigate(-1)}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
            >
              กลับไปหน้าร้านอาหาร
            </button>
          </div>
        )}

        {/* Menu Items */}
        {!isLoading && !error && menus.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800">เมนูอาหาร ({menus.length} รายการ)</h2>
            
            <div className="grid gap-4">
              {menus.map((menu) => (
                <MenuCard 
                  key={menu.id} 
                  menu={menu} 
                  restaurant={restaurant}
                />
              ))}
            </div>
          </div>
        )}

        {/* Fixed Cart Summary */}
        {totalCartItems > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 z-20">
            <div className="max-w-4xl mx-auto flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">รายการในตะกร้า</p>
                <p className="font-bold">{totalCartItems} รายการ</p>
              </div>
              <button
                onClick={() => navigate('/customer/cart')}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                ดูตะกร้า ฿{totalCartPrice}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Menu Card Component
const MenuCard = ({ menu, restaurant }) => {
  if (!menu || !menu.id) return null;

  // เตรียมข้อมูลสำหรับ AddToCartButton
  const menuItem = {
    ...menu,
    restaurantId: restaurant?.id || menu.restaurantId,
    restaurantName: restaurant?.restaurantName || restaurant?.username || menu.restaurantName || 'ร้านอาหาร'
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Menu Image */}
        <div className="w-full md:w-32 h-32 flex-shrink-0">
          {menu.image ? (
            <img
              src={menu.image}
              alt={menu.name || "เมนูอาหาร"}
              className="w-full h-full object-cover rounded-lg border"
              onError={(e) => {
                e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'%3E%3Crect width='128' height='128' fill='%23f3f4f6'/%3E%3Ctext x='64' y='64' font-family='Arial' font-size='40' fill='%23666' text-anchor='middle'%3E🍛%3C/text%3E%3C/svg%3E";
              }}
            />
          ) : (
            <div className="w-full h-full bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-4xl">🍛</span>
            </div>
          )}
        </div>

        {/* Menu Details */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              {menu.name || "ไม่มีชื่อเมนู"}
            </h3>
            
            {menu.description && (
              <p className="text-gray-600 mb-3">{menu.description}</p>
            )}
            
            <div className="flex items-center space-x-3 mb-4">
              <span className="text-2xl font-bold text-green-600">
                ฿{Number(menu.price || 0).toLocaleString()}
              </span>
              {menu.category && (
                <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                  {menu.category}
                </span>
              )}
            </div>
          </div>

          {/* Add to Cart Button */}
          <div className="flex justify-end">
            <AddToCartButton 
              item={menuItem}
              variant="default"
              size="md"
            />
          </div>
        </div>
      </div>
    </div>
  );
};