import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import { dataStore } from "../../dataStore";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Edit, 
  Save, 
  X,
  Package,
  Star,
  DollarSign,
  LogOut,
  Camera,
  Upload,
  Check
} from "lucide-react";

const Profile = () => {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    profileImage: ""
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    favoriteRestaurant: null,
    avgRating: 0
  });

  const { user, logout, loginCustomer } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      // Load profile from localStorage if exists
      const savedProfile = localStorage.getItem(`customer_profile_${user.id}`);
      if (savedProfile) {
        const parsedProfile = JSON.parse(savedProfile);
        setProfile({
          name: user.name || parsedProfile.name || "",
          email: user.email || parsedProfile.email || "",
          phone: user.phone || parsedProfile.phone || "",
          address: user.address || parsedProfile.address || "",
          profileImage: parsedProfile.profileImage || ""
        });
      } else {
        setProfile({
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
          address: user.address || "",
          profileImage: ""
        });
      }
      loadUserStats();
    }
  }, [user]);

  const loadUserStats = () => {
    try {
      const userOrders = dataStore.getOrdersByCustomer(user.id);
      const completedOrders = userOrders.filter(order => order.status === 'completed');
      const totalSpent = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);

      // Find favorite restaurant
      const restaurantCounts = {};
      completedOrders.forEach(order => {
        restaurantCounts[order.restaurantName] = (restaurantCounts[order.restaurantName] || 0) + 1;
      });

      const favoriteRestaurant = Object.keys(restaurantCounts).reduce((a, b) => 
        restaurantCounts[a] > restaurantCounts[b] ? a : b, null
      );

      setStats({
        totalOrders: userOrders.length,
        totalSpent,
        favoriteRestaurant,
        avgRating: 4.8 // Mock rating
      });
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('ไฟล์รูปภาพต้องมีขนาดไม่เกิน 5MB');
      return;
    }

    setUploadingImage(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageDataUrl = e.target.result;
      
      // Update profile state
      setProfile(prev => ({
        ...prev,
        profileImage: imageDataUrl
      }));
      
      // Save to localStorage immediately
      const profileData = {
        ...profile,
        profileImage: imageDataUrl
      };
      localStorage.setItem(`customer_profile_${user.id}`, JSON.stringify(profileData));
      
      setUploadingImage(false);
      alert('อัปโหลดรูปโปรไฟล์สำเร็จ');
    };

    reader.onerror = () => {
      setUploadingImage(false);
      alert('เกิดข้อผิดพลาดในการอัปโหลดรูป');
    };

    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!profile.name.trim() || !profile.email.trim() || !profile.phone.trim() || !profile.address.trim()) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    setLoading(true);
    try {
      // Save to localStorage
      localStorage.setItem(`customer_profile_${user.id}`, JSON.stringify(profile));
      
      // Update user data through auth context
      const result = await loginCustomer(profile);
      
      if (result.success) {
        alert('อัปเดตโปรไฟล์สำเร็จ');
        setEditing(false);
      } else {
        alert('เกิดข้อผิดพลาด: ' + result.error);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('คุณต้องการออกจากระบบหรือไม่?')) {
      logout();
      navigate('/login');
    }
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white rounded-2xl p-6 shadow-sm border">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <p className="text-sm text-gray-600 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            {/* Profile Image */}
            <div className="relative">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg mx-auto"
                />
              ) : (
                <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-3xl mx-auto">
                  {profile.name.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
              
              {/* Upload Button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg border hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploadingImage ? (
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Camera className="w-4 h-4 text-gray-600" />
                )}
              </button>
            </div>
            
            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-800 mt-4">{profile.name || 'ผู้ใช้'}</h1>
          <p className="text-gray-600">{profile.email}</p>
          <p className="text-sm text-gray-500 mt-2">คลิกที่ไอคอนกล้องเพื่อเปลี่ยนรูปโปรไฟล์</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="ออเดอร์ทั้งหมด"
            value={stats.totalOrders}
            icon={Package}
            color="bg-blue-500"
          />
          <StatCard
            title="ยอดใช้จ่ายรวม"
            value={`฿${stats.totalSpent.toLocaleString()}`}
            icon={DollarSign}
            color="bg-green-500"
          />
          <StatCard
            title="ร้านโปรด"
            value={stats.favoriteRestaurant || 'ยังไม่มี'}
            icon={Star}
            color="bg-yellow-500"
          />
          <StatCard
            title="คะแนนของคุณ"
            value={stats.avgRating.toFixed(1)}
            icon={Star}
            color="bg-purple-500"
          />
        </div>

        {/* Profile Form */}
        <div className="bg-white rounded-2xl shadow-sm border p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800">ข้อมูลส่วนตัว</h3>
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>แก้ไข</span>
              </button>
            ) : (
              <div className="flex space-x-2">
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>บันทึก</span>
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="flex items-center space-x-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                  <span>ยกเลิก</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-2" />
                ชื่อ-นามสกุล
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({...profile, name: e.target.value})}
                disabled={!editing}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  !editing ? 'bg-gray-50 cursor-not-allowed' : ''
                }`}
                placeholder="กรอกชื่อ-นามสกุล"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                อีเมล
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({...profile, email: e.target.value})}
                disabled={!editing}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  !editing ? 'bg-gray-50 cursor-not-allowed' : ''
                }`}
                placeholder="กรอกอีเมล"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-2" />
                เบอร์โทรศัพท์
              </label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({...profile, phone: e.target.value})}
                disabled={!editing}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  !editing ? 'bg-gray-50 cursor-not-allowed' : ''
                }`}
                placeholder="กรอกเบอร์โทรศัพท์"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-2" />
                ที่อยู่จัดส่ง
              </label>
              <textarea
                value={profile.address}
                onChange={(e) => setProfile({...profile, address: e.target.value})}
                disabled={!editing}
                rows="3"
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none ${
                  !editing ? 'bg-gray-50 cursor-not-allowed' : ''
                }`}
                placeholder="กรอกที่อยู่จัดส่ง"
              />
            </div>
          </div>

          {/* Image Upload Section */}
          <div className="mt-6 pt-6 border-t">
            <h4 className="text-lg font-medium text-gray-800 mb-4">รูปโปรไฟล์</h4>
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                {profile.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt="Current profile"
                    className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-10 h-10 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadingImage ? (
                    <>
                      <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                      <span>กำลังอัปโหลด...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>เปลี่ยนรูปโปรไฟล์</span>
                    </>
                  )}
                </button>
                <p className="text-sm text-gray-500 mt-2">
                  รองรับไฟล์ JPG, PNG, GIF ขนาดไม่เกิน 5MB
                </p>
              </div>
            </div>
          </div>

          {!editing && (
            <div className="mt-8 pt-8 border-t">
              <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
                <div>
                  <p><strong>สมาชิกตั้งแต่:</strong> {new Date(user?.createdAt || Date.now()).toLocaleDateString('th-TH')}</p>
                  <p><strong>อัปเดตล่าสุด:</strong> {new Date().toLocaleDateString('th-TH')}</p>
                </div>
                <div>
                  <p><strong>สถานะ:</strong> <span className="text-green-600 font-medium">ใช้งานปกติ</span></p>
                  <p><strong>ประเภทสมาชิก:</strong> <span className="text-blue-600 font-medium">ลูกค้าทั่วไป</span></p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <button 
            onClick={() => navigate('/customer/restaurants')}
            className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow text-center"
          >
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Package className="w-5 h-5 text-green-600" />
            </div>
            <p className="font-medium text-gray-800">สั่งอาหาร</p>
          </button>
          
          <button 
            onClick={() => navigate('/customer/orders')}
            className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow text-center"
          >
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
            <p className="font-medium text-gray-800">ออเดอร์ของฉัน</p>
          </button>
          
          <button 
            onClick={() => navigate('/customer/history')}
            className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow text-center"
          >
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Star className="w-5 h-5 text-purple-600" />
            </div>
            <p className="font-medium text-gray-800">ประวัติ</p>
          </button>
          
          <button className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow text-center">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Star className="w-5 h-5 text-orange-600" />
            </div>
            <p className="font-medium text-gray-800">คูปอง</p>
          </button>
        </div>

        {/* Logout Button */}
        <div className="mt-8">
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 text-white py-4 rounded-2xl hover:bg-red-700 transition-colors font-medium flex items-center justify-center space-x-2"
          >
            <LogOut className="w-5 h-5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;