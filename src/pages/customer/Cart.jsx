import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import { useCart } from "../../context/CartContext";
import { 
  ArrowLeft, 
  Plus, 
  Minus, 
  Trash2, 
  ShoppingCart,
  Store,
  User
} from "lucide-react";

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    cartItems,
    updateQuantity, 
    removeFromCart, 
    clearCart, 
    getTotalItems, 
    getTotalPrice 
  } = useCart();

  const handleCheckout = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/customer/checkout');
  };

  // Group items by restaurant with safety checks
  const itemsByRestaurant = (cartItems || []).reduce((acc, item) => {
    if (!item || !item.id) return acc;
    
    const restaurantId = item.restaurantId || 'unknown';
    if (!acc[restaurantId]) {
      acc[restaurantId] = {
        restaurantName: item.restaurantName || 'ร้านอาหาร',
        items: []
      };
    }
    acc[restaurantId].items.push(item);
    return acc;
  }, {});

  const totalAmount = getTotalPrice() || 0;
  const totalItems = getTotalItems() || 0;

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate("/customer/restaurants")}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-bold">ตะกร้าสินค้า</h1>
            </div>
          </div>
        </div>

        {/* Empty Cart */}
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="text-center">
            <ShoppingCart className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-800 mb-4">ตะกร้าของคุณว่างเปล่า</h2>
            <p className="text-gray-600 mb-8">เลือกอาหารจากร้านโปรดของคุณ</p>
            <button
              onClick={() => navigate("/customer/restaurants")}
              className="bg-green-600 text-white px-8 py-3 rounded-full hover:bg-green-700 transition-colors font-medium"
            >
              เลือกร้านอาหาร
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate("/customer/restaurants")}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-bold">ตะกร้าสินค้า</h1>
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                {totalItems} รายการ
              </span>
            </div>
            
            <button
              onClick={clearCart}
              className="text-red-600 hover:text-red-700 text-sm font-medium"
            >
              ล้างตะกร้า
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {Object.entries(itemsByRestaurant).map(([restaurantId, restaurantData]) => (
              <div key={restaurantId} className="bg-white rounded-2xl shadow-sm border p-6">
                {/* Restaurant Header */}
                <div className="flex items-center space-x-3 mb-4 pb-4 border-b">
                  <Store className="w-5 h-5 text-green-600" />
                  <h3 className="font-bold text-lg text-gray-800">
                    {restaurantData.restaurantName}
                  </h3>
                </div>

                {/* Items */}
                <div className="space-y-4">
                  {(restaurantData.items || []).map((item) => {
                    if (!item || !item.id) return null;
                    
                    return (
                      <div key={item.cartItemId || item.id} className="flex items-start space-x-4">
                        {/* Item Image */}
                        <img
                          src={item.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop'}
                          alt={item.name || 'อาหาร'}
                          className="w-16 h-16 object-cover rounded-lg"
                        />

                        {/* Item Details */}
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-800">{item.name || 'ไม่ระบุชื่อ'}</h4>
                          
                          {/* Selected Options */}
                          {item.selectedOptions && Array.isArray(item.selectedOptions) && item.selectedOptions.length > 0 && (
                            <div className="mt-1 space-y-1">
                              {item.selectedOptions.map((option, index) => (
                                <div key={index} className="text-sm text-gray-600 flex justify-between">
                                  <span>• {option.label || ''}</span>
                                  {(option.price || 0) > 0 && <span>+฿{option.price}</span>}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Special Instructions */}
                          {item.specialInstructions && (
                            <div className="mt-1">
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">หมายเหตุ:</span> {item.specialInstructions}
                              </p>
                            </div>
                          )}

                          <div className="mt-2 flex items-center justify-between">
                            <p className="text-green-600 font-bold">
                              ฿{item.totalPrice || ((item.price || 0) * (item.quantity || 0))}
                            </p>
                            
                            {/* Quantity Controls */}
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => updateQuantity && updateQuantity(
                                  item.id, 
                                  (item.quantity || 0) - 1, 
                                  item.cartItemId
                                )}
                                className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="font-bold text-lg w-8 text-center">
                                {item.quantity || 0}
                              </span>
                              <button
                                onClick={() => updateQuantity && updateQuantity(
                                  item.id, 
                                  (item.quantity || 0) + 1, 
                                  item.cartItemId
                                )}
                                className="w-8 h-8 bg-green-600 hover:bg-green-700 text-white rounded-full flex items-center justify-center transition-colors"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={() => removeFromCart && removeFromCart(item.id, item.cartItemId)}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border p-6 sticky top-24">
              <h3 className="font-bold text-lg mb-4">สรุปคำสั่งซื้อ</h3>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between">
                  <span>รวมเมนู ({totalItems} รายการ)</span>
                  <span>฿{totalAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span>ค่าจัดส่ง</span>
                  <span>฿25</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-bold text-lg">
                    <span>รวมทั้งหมด</span>
                    <span className="text-green-600">฿{totalAmount + 25}</span>
                  </div>
                </div>
              </div>

              {/* User Status */}
              {user ? (
                <div className="bg-green-50 p-4 rounded-lg mb-4">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-green-600" />
                    <span className="text-green-700 font-medium">เข้าสู่ระบบแล้ว</span>
                  </div>
                  <p className="text-sm text-green-600 mt-1">{user.name}</p>
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-4">
                  <p className="text-yellow-800 text-sm">
                    กรุณาเข้าสู่ระบบเพื่อทำการสั่งซื้อ
                  </p>
                </div>
              )}

              <button
                onClick={handleCheckout}
                className="w-full bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition-colors"
              >
                {user ? 'ดำเนินการสั่งซื้อ' : 'เข้าสู่ระบบเพื่อสั่งซื้อ'}
              </button>

              <button
                onClick={() => navigate("/customer/restaurants")}
                className="w-full border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors mt-3"
              >
                เลือกเมนูเพิ่ม
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;