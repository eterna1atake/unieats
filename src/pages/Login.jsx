import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { ShoppingBag, User, Bike, Mail, Phone, MapPin, Lock, Eye, EyeOff } from "lucide-react";

const Login = () => {
  const [userType, setUserType] = useState("customer");
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { 
    registerRestaurant,
    loginRestaurant, 
    registerRider,
    loginRider, 
    registerCustomer,
    loginCustomer 
  } = useAuth();

  // Form states
  const [restaurantForm, setRestaurantForm] = useState({
    username: "",
    password: ""
  });

  const [riderForm, setRiderForm] = useState({
    username: "",
    password: ""
  });

  const [customerForm, setCustomerForm] = useState({
    email: "",
    password: "",
    name: "",
    phone: "",
    address: ""
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (userType === "restaurant") {
      if (!restaurantForm.username) newErrors.username = "กรุณากรอกชื่อผู้ใช้";
      else if (!restaurantForm.username.endsWith('.shop')) newErrors.username = "ชื่อผู้ใช้ต้องลงท้ายด้วย .shop";
      if (!restaurantForm.password) newErrors.password = "กรุณากรอกรหัสผ่าน";
      else if (restaurantForm.password.length < 6) newErrors.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
    }

    if (userType === "rider") {
      if (!riderForm.username) newErrors.username = "กรุณากรอกชื่อผู้ใช้";
      else if (!riderForm.username.endsWith('.rider')) newErrors.username = "ชื่อผู้ใช้ต้องลงท้ายด้วย .rider";
      if (!riderForm.password) newErrors.password = "กรุณากรอกรหัสผ่าน";
      else if (riderForm.password.length < 6) newErrors.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
    }

    if (userType === "customer") {
      if (!customerForm.email) newErrors.email = "กรุณากรอกอีเมล";
      else if (!/\S+@\S+\.\S+/.test(customerForm.email)) newErrors.email = "รูปแบบอีเมลไม่ถูกต้อง";
      if (!customerForm.password) newErrors.password = "กรุณากรอกรหัสผ่าน";
      else if (customerForm.password.length < 6) newErrors.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
      
      // สำหรับสมัครสมาชิก ต้องกรอกครบ
      if (isRegisterMode) {
        if (!customerForm.name) newErrors.name = "กรุณากรอกชื่อ";
        if (!customerForm.phone) newErrors.phone = "กรุณากรอกเบอร์โทรศัพท์";
        if (!customerForm.address) newErrors.address = "กรุณากรอกที่อยู่";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      let result;

      if (userType === "restaurant") {
        if (isRegisterMode) {
          result = await registerRestaurant(restaurantForm);
        } else {
          result = await loginRestaurant(restaurantForm);
        }
        if (result.success) navigate("/restaurant/dashboard");
      } 
      else if (userType === "rider") {
        if (isRegisterMode) {
          result = await registerRider(riderForm);
        } else {
          result = await loginRider(riderForm);
        }
        if (result.success) navigate("/rider/dashboard");
      } 
      else if (userType === "customer") {
        if (isRegisterMode) {
          result = await registerCustomer(customerForm);
        } else {
          result = await loginCustomer(customerForm);
        }
        if (result.success) navigate("/customer/restaurants");
      }

      if (!result.success) {
        setErrors({ general: result.error || "เข้าสู่ระบบไม่สำเร็จ" });
      }
    } catch (error) {
      console.error('Submit error:', error);
      setErrors({ general: "เกิดข้อผิดพลาด กรุณาลองใหม่" });
    } finally {
      setLoading(false);
    }
  };

  const userTypes = [
    {
      key: "customer",
      label: "ลูกค้า",
      icon: ShoppingBag,
      color: "from-green-400 to-green-600",
      description: "สั่งอาหารออนไลน์"
    },
    {
      key: "restaurant",
      label: "ร้านค้า", 
      icon: User,
      color: "from-blue-400 to-blue-600",
      description: "จัดการร้านอาหาร"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 font-thai">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">UniEats</h1>
                <p className="text-sm text-gray-500">ระบบสั่งอาหารออนไลน์</p>
              </div>
            </div>
            <button
              onClick={() => navigate("/customer/restaurants")}
              className="text-green-600 hover:text-green-700 font-medium"
            >
              ดูร้านค้าก่อน →
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          
          {/* User Type Selector */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
              {isRegisterMode ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {userTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.key}
                    onClick={() => setUserType(type.key)}
                    className={`relative p-4 rounded-xl border-2 transition-all ${
                      userType === type.key
                        ? "border-green-500 bg-green-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${type.color} flex items-center justify-center mx-auto mb-2`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <p className={`text-sm font-medium ${
                      userType === type.key ? "text-green-700" : "text-gray-600"
                    }`}>
                      {type.label}
                    </p>
                  </button>
                );
              })}
            </div>
            <p className="text-center text-sm text-gray-500 mt-3">
              {userTypes.find(t => t.key === userType)?.description}
            </p>
          </div>

          {/* Toggle Register/Login Mode */}
          <div className="mb-6 flex justify-center">
            <div className="bg-gray-100 rounded-lg p-1 flex">
              <button
                onClick={() => setIsRegisterMode(false)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  !isRegisterMode 
                    ? "bg-white text-gray-900 shadow-sm" 
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                เข้าสู่ระบบ
              </button>
              <button
                onClick={() => setIsRegisterMode(true)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  isRegisterMode 
                    ? "bg-white text-gray-900 shadow-sm" 
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                สมัครสมาชิก
              </button>
            </div>
          </div>

          {/* Error Message */}
          {errors.general && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{errors.general}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Restaurant Form */}
            {userType === "restaurant" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ชื่อผู้ใช้
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="myrestaurant.shop"
                      value={restaurantForm.username}
                      onChange={(e) => setRestaurantForm({...restaurantForm, username: e.target.value})}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                        errors.username ? "border-red-300" : "border-gray-300"
                      }`}
                    />
                  </div>
                  {errors.username && <p className="text-sm text-red-600 mt-1">{errors.username}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    รหัสผ่าน
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="รหัสผ่าน"
                      value={restaurantForm.password}
                      onChange={(e) => setRestaurantForm({...restaurantForm, password: e.target.value})}
                      className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                        errors.password ? "border-red-300" : "border-gray-300"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password}</p>}
                </div>
              </>
            )}

            {/* Customer Form */}
            {userType === "customer" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    อีเมล
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({...customerForm, email: e.target.value})}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                        errors.email ? "border-red-300" : "border-gray-300"
                      }`}
                    />
                  </div>
                  {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    รหัสผ่าน
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="รหัสผ่าน"
                      value={customerForm.password}
                      onChange={(e) => setCustomerForm({...customerForm, password: e.target.value})}
                      className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                        errors.password ? "border-red-300" : "border-gray-300"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password}</p>}
                </div>

                {/* ฟิลด์เพิ่มเติมสำหรับสมัครสมาชิก */}
                {isRegisterMode && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ชื่อ-นามสกุล <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          placeholder="สมชาย ใจดี"
                          value={customerForm.name}
                          onChange={(e) => setCustomerForm({...customerForm, name: e.target.value})}
                          className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                            errors.name ? "border-red-300" : "border-gray-300"
                          }`}
                        />
                      </div>
                      {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        เบอร์โทรศัพท์ <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="tel"
                          placeholder="081-234-5678"
                          value={customerForm.phone}
                          onChange={(e) => setCustomerForm({...customerForm, phone: e.target.value})}
                          className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                            errors.phone ? "border-red-300" : "border-gray-300"
                          }`}
                        />
                      </div>
                      {errors.phone && <p className="text-sm text-red-600 mt-1">{errors.phone}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ที่อยู่จัดส่ง <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <textarea
                          placeholder="123 หมู่ 1 ตำบล อำเภอ จังหวัด 10000"
                          value={customerForm.address}
                          onChange={(e) => setCustomerForm({...customerForm, address: e.target.value})}
                          rows="3"
                          className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none ${
                            errors.address ? "border-red-300" : "border-gray-300"
                          }`}
                        />
                      </div>
                      {errors.address && <p className="text-sm text-red-600 mt-1">{errors.address}</p>}
                    </div>
                  </>
                )}
              </>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-lg font-medium hover:from-green-600 hover:to-green-700 focus:ring-4 focus:ring-green-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  {isRegisterMode ? "กำลังสมัครสมาชิก..." : "กำลังเข้าสู่ระบบ..."}
                </div>
              ) : (
                `${isRegisterMode ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}`
              )}
            </button>
          </form>

          {/* Guest Access for Customer */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={() => navigate("/customer/restaurants")}
              className="w-full text-green-600 hover:text-green-700 font-medium py-2"
            >
              ดูร้านค้าก่อน (ไม่ต้องสมัครสมาชิก)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;