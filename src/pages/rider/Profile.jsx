import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import { dataStore, ORDER_STATUS } from "../../dataStore";
import { 
  User, 
  Phone, 
  Star, 
  Bike,
  Edit, 
  Save, 
  X,
  Package,
  DollarSign,
  Clock,
  MapPin,
  LogOut,
  Camera,
  Award,
  Upload,
  Trash2
} from "lucide-react";

const Profile = () => {
  const [profile, setProfile] = useState({
    name: "",
    phone: "",
    vehicle: "มอเตอร์ไซค์",
    experience: "1 ปี",
    profileImage: null
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [stats, setStats] = useState({
    totalDeliveries: 0,
    totalEarnings: 0,
    rating: 4.8,
    thisMonth: 0
  });

  const fileInputRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      // Load rider profile from dataStore
      const riders = dataStore.getRiders();
      const riderData = riders.find(r => r.name.includes(user.name)) || riders[0];
      
      if (riderData) {
        setProfile({
          name: riderData.name || user.name || "",
          phone: riderData.phone || "",
          vehicle: riderData.vehicle || "มอเตอร์ไซค์",
          experience: "1 ปี",
          profileImage: riderData.profileImage || null
        });
      }
      loadRiderStats();
    }
  }, [user]);

  const loadRiderStats = () => {
    try {
      // Get rider's completed deliveries
      const allOrders = dataStore.getOrders();
      const riderOrders = allOrders.filter(order => 
        order.status === ORDER_STATUS.COMPLETED && 
        (order.riderName?.includes(user.name) || order.riderId)
      );

      const totalEarnings = riderOrders.reduce((sum, order) => {
        return sum + 25 + (order.totalAmount * 0.1); // 25 delivery fee + 10% commission
      }, 0);

      // This month orders
      const thisMonth = new Date().getMonth();
      const thisMonthOrders = riderOrders.filter(order => 
        new Date(order.completedAt || order.createdAt).getMonth() === thisMonth
      );

      setStats({
        totalDeliveries: riderOrders.length,
        totalEarnings: totalEarnings,
        rating: 4.8, // Mock rating
        thisMonth: thisMonthOrders.length
      });

    } catch (error) {
      console.error('Error loading rider stats:', error);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      alert('กรุณาเลือกไฟล์รูปภาพ (JPG, PNG, GIF เท่านั้น)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('ขนาดไฟล์ต้องไม่เกิน 5MB');
      return;
    }

    setUploadingImage(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = e.target.result;
      
      // Update profile with new image
      const updatedProfile = { ...profile, profileImage: imageData };
      setProfile(updatedProfile);
      
      // Save to localStorage immediately
      saveProfileImage(imageData);
      
      setUploadingImage(false);
    };

    reader.onerror = () => {
      alert('เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ');
      setUploadingImage(false);
    };

    reader.readAsDataURL(file);
  };

  const saveProfileImage = (imageData) => {
    try {
      const riders = dataStore.getRiders();
      const riderIndex = riders.findIndex(r => r.name.includes(user.name));
      
      if (riderIndex !== -1) {
        riders[riderIndex] = { ...riders[riderIndex], profileImage: imageData };
        localStorage.setItem('riders', JSON.stringify(riders));
      }
    } catch (error) {
      console.error('Error saving profile image:', error);
      alert('เกิดข้อผิดพลาดในการบันทึกรูปภาพ');
    }
  };

  const handleRemoveImage = () => {
    if (window.confirm('คุณต้องการลบรูปโปรไฟล์หรือไม่?')) {
      const updatedProfile = { ...profile, profileImage: null };
      setProfile(updatedProfile);
      
      // Remove from localStorage
      try {
        const riders = dataStore.getRiders();
        const riderIndex = riders.findIndex(r => r.name.includes(user.name));
        
        if (riderIndex !== -1) {
          riders[riderIndex] = { ...riders[riderIndex], profileImage: null };
          localStorage.setItem('riders', JSON.stringify(riders));
        }
      } catch (error) {
        console.error('Error removing profile image:', error);
      }
    }
  };

  const handleSave = () => {
    if (!profile.name.trim() || !profile.phone.trim()) {
      alert('กรุณากรอกชื่อและเบอร์โทรศัพท์');
      return;
    }

    setLoading(true);
    try {
      // Update rider data in localStorage
      const riders = dataStore.getRiders();
      const riderIndex = riders.findIndex(r => r.name.includes(user.name));
      
      if (riderIndex !== -1) {
        riders[riderIndex] = { ...riders[riderIndex], ...profile };
        localStorage.setItem('riders', JSON.stringify(riders));
        alert('อัปเดตโปรไฟล์สำเร็จ');
        setEditing(false);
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

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-2xl p-6 shadow-sm border">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <p className="text-sm text-gray-600 mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            {/* Profile Image */}
            <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-white shadow-lg">
              {profile.profileImage ? (
                <img 
                  src={profile.profileImage} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold text-3xl">
                  {profile.name.charAt(0).toUpperCase() || 'R'}
                </div>
              )}
            </div>

            {/* Upload/Camera Button */}
            <div className="absolute bottom-0 right-0 flex space-x-1">
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                className="bg-white rounded-full p-2 shadow-lg border hover:bg-gray-50 transition-colors disabled:opacity-50"
                title="อัปโหลดรูปภาพ"
              >
                {uploadingImage ? (
                  <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Upload className="w-4 h-4 text-gray-600" />
                )}
              </button>

              {profile.profileImage && (
                <button 
                  onClick={handleRemoveImage}
                  className="bg-red-500 rounded-full p-2 shadow-lg border hover:bg-red-600 transition-colors"
                  title="ลบรูปภาพ"
                >
                  <Trash2 className="w-4 h-4 text-white" />
                </button>
              )}
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          <h1 className="text-2xl font-bold text-gray-800">{profile.name || 'ไรเดอร์'}</h1>
          <div className="flex items-center justify-center space-x-2 mt-2">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-gray-600">{stats.rating} คะแนน</span>
            <span className="text-gray-400">•</span>
            <span className="text-gray-600">{profile.experience} ประสบการณ์</span>
          </div>
          
          {/* Upload Instructions */}
          {!profile.profileImage && (
            <p className="text-xs text-gray-500 mt-2">คลิกปุ่มอัปโหลดเพื่อเพิ่มรูปโปรไฟล์</p>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="ส่งทั้งหมด"
            value={stats.totalDeliveries}
            icon={Package}
            color="bg-blue-500"
            subtitle="ออเดอร์"
          />
          <StatCard
            title="รายได้รวม"
            value={`฿${Math.round(stats.totalEarnings).toLocaleString()}`}
            icon={DollarSign}
            color="bg-green-500"
            subtitle="บาท"
          />
          <StatCard
            title="เดือนนี้"
            value={stats.thisMonth}
            icon={Clock}
            color="bg-orange-500"
            subtitle="ออเดอร์"
          />
          <StatCard
            title="คะแนน"
            value={stats.rating.toFixed(1)}
            icon={Star}
            color="bg-yellow-500"
            subtitle="จาก 5.0"
          />
        </div>

        {/* Profile Form */}
        <div className="bg-white rounded-2xl shadow-sm border p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800">ข้อมูลส่วนตัว</h3>
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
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

          {/* Image Upload Section in Form */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Camera className="w-4 h-4 inline mr-2" />
              รูปโปรไฟล์
            </label>
            
            <div className="flex items-center space-x-4">
              {profile.profileImage ? (
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gray-300">
                    <img 
                      src={profile.profileImage} 
                      alt="Profile Preview" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-green-600 font-medium">รูปโปรไฟล์ถูกอัปโหลดแล้ว</p>
                    <p className="text-xs text-gray-500">คลิกปุ่มอัปโหลดเพื่อเปลี่ยนรูปใหม่</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-full bg-gray-300 flex items-center justify-center">
                    <Camera className="w-8 h-8 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">ยังไม่มีรูปโปรไฟล์</p>
                    <p className="text-xs text-gray-500">อัปโหลดรูปโปรไฟล์ของคุณ (JPG, PNG, GIF, ไม่เกิน 5MB)</p>
                  </div>
                </div>
              )}
              
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 text-sm"
                >
                  {uploadingImage ? 'กำลังอัปโหลด...' : 'อัปโหลด'}
                </button>
                
                {profile.profileImage && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-sm"
                  >
                    ลบ
                  </button>
                )}
              </div>
            </div>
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
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  !editing ? 'bg-gray-50 cursor-not-allowed' : ''
                }`}
                placeholder="กรอกชื่อ-นามสกุล"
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
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  !editing ? 'bg-gray-50 cursor-not-allowed' : ''
                }`}
                placeholder="กรอกเบอร์โทรศัพท์"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Bike className="w-4 h-4 inline mr-2" />
                พาหนะ
              </label>
              <select
                value={profile.vehicle}
                onChange={(e) => setProfile({...profile, vehicle: e.target.value})}
                disabled={!editing}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  !editing ? 'bg-gray-50 cursor-not-allowed' : ''
                }`}
              >
                <option value="มอเตอร์ไซค์">มอเตอร์ไซค์</option>
                <option value="รถจักรยานยนต์">รถจักรยานยนต์</option>
                <option value="จักรยาน">จักรยาน</option>
                <option value="รถยนต์">รถยนต์</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Award className="w-4 h-4 inline mr-2" />
                ประสบการณ์
              </label>
              <select
                value={profile.experience}
                onChange={(e) => setProfile({...profile, experience: e.target.value})}
                disabled={!editing}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  !editing ? 'bg-gray-50 cursor-not-allowed' : ''
                }`}
              >
                <option value="ใหม่">ไรเดอร์ใหม่</option>
                <option value="6 เดือน">6 เดือน</option>
                <option value="1 ปี">1 ปี</option>
                <option value="2 ปี">2 ปี</option>
                <option value="3 ปี+">3 ปีขึ้นไป</option>
              </select>
            </div>
          </div>

          {!editing && (
            <div className="mt-8 pt-8 border-t">
              <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
                <div>
                  <p><strong>เริ่มงานเมื่อ:</strong> {new Date().toLocaleDateString('th-TH')}</p>
                  <p><strong>สถานะ:</strong> <span className="text-green-600 font-medium">ออนไลน์</span></p>
                </div>
                <div>
                  <p><strong>พื้นที่ให้บริการ:</strong> กรุงเทพและปริมณฑล</p>
                  <p><strong>ประเภท:</strong> <span className="text-purple-600 font-medium">ไรเดอร์ประจำ</span></p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Performance Metrics */}
        <div className="bg-white rounded-2xl shadow-sm border p-8 mb-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">ประสิทธิภาพการทำงาน</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <p className="text-2xl font-bold text-green-600">18 นาที</p>
              <p className="text-sm text-green-700">เวลาเฉลี่ยต่อออเดอร์</p>
            </div>
            
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Star className="w-8 h-8 text-white" />
              </div>
              <p className="text-2xl font-bold text-blue-600">98%</p>
              <p className="text-sm text-blue-700">อัตราความสำเร็จ</p>
            </div>
            
            <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <MapPin className="w-8 h-8 text-white" />
              </div>
              <p className="text-2xl font-bold text-purple-600">
                {stats.totalDeliveries > 0 ? (stats.totalDeliveries * 3.5).toFixed(0) : 0} กม
              </p>
              <p className="text-sm text-purple-700">ระยะทางรวม</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <button 
            onClick={() => navigate('/rider/dashboard')}
            className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow text-center"
          >
            <Package className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="font-medium text-gray-800">งานปัจจุบัน</p>
          </button>
          
          <button 
            onClick={() => navigate('/rider/history')}
            className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow text-center"
          >
            <Clock className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="font-medium text-gray-800">ประวัติการส่ง</p>
          </button>
          
          <button className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow text-center">
            <DollarSign className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="font-medium text-gray-800">รายได้</p>
          </button>
          
          <button className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow text-center">
            <Star className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <p className="font-medium text-gray-800">รีวิว</p>
          </button>
        </div>

        {/* Achievements */}
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-2xl p-6 mb-8">
          <h4 className="font-bold text-yellow-800 mb-4">🏆 ความสำเร็จ</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Star className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-yellow-800">ไรเดอร์ยอดเยี่ยม</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-blue-800">ตรงเวลา</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Package className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-green-800">มืออาชีพ</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Award className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-purple-800">ไรเดอร์ดีเด่น</p>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <div>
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