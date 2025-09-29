import React, { useState, useEffect } from "react";
import { dataStore, statusLabels, ORDER_STATUS } from "../../dataStore";
import { 
  ShoppingBag, 
  DollarSign, 
  ChefHat, 
  TrendingUp,
  Clock,
  Package,
  Users,
  Store,
  Power,
  MessageCircle,
  CheckCircle,
  AlertCircle
} from "lucide-react";

const Dashboard = () => {
  const [stats, setStats] = useState({
    todayOrders: 0,
    todayRevenue: 0,
    pendingOrders: 0,
    cookingOrders: 0,
    completedOrders: 0,
    pendingPayments: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState(null);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    loadDashboardData();
    // Refresh data every 30 seconds
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = () => {
    try {
      // Get restaurant info
      const restaurants = dataStore.getRestaurants();
      const currentRestaurant = restaurants[0]; // สำหรับ demo ใช้ร้านแรก
      setRestaurant(currentRestaurant);

      // Get today's date
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      
      // Get all orders
      const allOrders = dataStore.getOrders();
      
      // Filter today's orders
      const todayOrders = allOrders.filter(order => 
        order.createdAt.split('T')[0] === todayStr
      );
      
      // Calculate statistics
      const todayRevenue = todayOrders
        .filter(order => order.status === ORDER_STATUS.COMPLETED)
        .reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      
      const pendingOrders = allOrders.filter(order => 
        order.status === ORDER_STATUS.PENDING
      ).length;
      
      const cookingOrders = allOrders.filter(order => 
        order.status === ORDER_STATUS.COOKING
      ).length;
      
      const completedOrders = todayOrders.filter(order => 
        order.status === ORDER_STATUS.COMPLETED
      ).length;

      // เพิ่มการนับออเดอร์ที่รอยืนยันการชำระเงิน
      const pendingPayments = allOrders.filter(order => 
        order.paymentStatus === 'pending_verification'
      ).length;
      
      // Get recent orders (last 10)
      const recent = allOrders
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);
      
      setStats({
        todayOrders: todayOrders.length,
        todayRevenue,
        pendingOrders,
        cookingOrders,
        completedOrders,
        pendingPayments
      });
      
      setRecentOrders(recent);
      setLoading(false);
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setLoading(false);
    }
  };

  const toggleRestaurantStatus = async () => {
    if (!restaurant) return;

    setToggling(true);
    try {
      const newStatus = !restaurant.isOpen;
      
      // อัปเดตสถานะร้าน
      dataStore.updateRestaurant(restaurant.id, { isOpen: newStatus });
      
      // อัปเดต state
      setRestaurant({ ...restaurant, isOpen: newStatus });
      
      const statusText = newStatus ? 'เปิด' : 'ปิด';
      alert(`${statusText}ร้านสำเร็จ`);
      
    } catch (error) {
      console.error('Error toggling restaurant status:', error);
      alert('เกิดข้อผิดพลาดในการเปลี่ยนสถานะร้าน');
    } finally {
      setToggling(false);
    }
  };

  const confirmPayment = async (orderId) => {
    try {
      // อัปเดตสถานะการชำระเงิน
      dataStore.updateOrder(orderId, {
        paymentStatus: 'confirmed',
        status: ORDER_STATUS.ACCEPTED
      });
      
      loadDashboardData();
      alert('ยืนยันการชำระเงินสำเร็จ');
    } catch (error) {
      console.error('Error confirming payment:', error);
      alert('เกิดข้อผิดพลาดในการยืนยันการชำระเงิน');
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, subtext, onClick }) => (
    <div 
      className={`bg-white rounded-2xl p-6 shadow-sm border hover:shadow-md transition-shadow ${
        onClick ? 'cursor-pointer' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {subtext && <p className="text-sm text-gray-500 mt-1">{subtext}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      [ORDER_STATUS.PENDING]: 'bg-yellow-100 text-yellow-800',
      [ORDER_STATUS.ACCEPTED]: 'bg-blue-100 text-blue-800',
      [ORDER_STATUS.COOKING]: 'bg-orange-100 text-orange-800',
      [ORDER_STATUS.READY]: 'bg-purple-100 text-purple-800',
      [ORDER_STATUS.DELIVERING]: 'bg-indigo-100 text-indigo-800',
      [ORDER_STATUS.COMPLETED]: 'bg-green-100 text-green-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section with Restaurant Status Toggle */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl text-white p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">ยินดีต้อนรับสู่ระบบจัดการร้านค้า</h1>
            <p className="text-green-100 text-lg">จัดการออเดอร์ เมนู และไรเดอร์ของคุณได้ที่นี่</p>
          </div>
          <div className="hidden md:block">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
              <Store className="w-12 h-12 text-white" />
            </div>
          </div>
        </div>
        
        {/* Restaurant Status Toggle */}
        <div className="mt-6 flex items-center justify-between bg-white/10 rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <Store className="w-6 h-6" />
            <div>
              <p className="font-medium">{restaurant?.name || 'ร้านอาหาร'}</p>
              <p className="text-sm opacity-90">
                สถานะ: {restaurant?.isOpen ? 'เปิดให้บริการ' : 'ปิดร้าน'}
              </p>
            </div>
          </div>
          <button
            onClick={toggleRestaurantStatus}
            disabled={toggling}
            className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              restaurant?.isOpen 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-white hover:bg-gray-100 text-gray-800'
            } disabled:opacity-50`}
          >
            {toggling ? (
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Power className="w-4 h-4" />
            )}
            <span>{restaurant?.isOpen ? 'ปิดร้าน' : 'เปิดร้าน'}</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="ออเดอร์วันนี้"
          value={stats.todayOrders}
          icon={Package}
          color="bg-blue-500"
          subtext={`เสร็จแล้ว ${stats.completedOrders} ออเดอร์`}
        />
        <StatCard
          title="รายรับวันนี้"
          value={`฿${stats.todayRevenue.toLocaleString()}`}
          icon={DollarSign}
          color="bg-green-500"
          subtext="จากออเดอร์ที่เสร็จสิ้น"
        />
        <StatCard
          title="รออนุมัติ"
          value={stats.pendingOrders}
          icon={Clock}
          color="bg-yellow-500"
          subtext="ต้องดำเนินการ"
        />
        <StatCard
          title="กำลังทำอาหาร"
          value={stats.cookingOrders}
          icon={ChefHat}
          color="bg-orange-500"
          subtext="กำลังเตรียม"
        />
      </div>

      {/* รอยืนยันการชำระเงิน */}
      {stats.pendingPayments > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border">
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800 flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-yellow-600" />
                <span>รอยืนยันการชำระเงิน ({stats.pendingPayments} ออเดอร์)</span>
              </h3>
            </div>
          </div>
          
          <div className="p-6">
            <div className="space-y-4">
              {recentOrders
                .filter(order => order.paymentStatus === 'pending_verification')
                .map((order) => (
                <div key={order.id} className="border border-yellow-200 bg-yellow-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-bold text-gray-800">{order.orderNumber}</h4>
                      <p className="text-sm text-gray-600">{order.customerName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">฿{order.totalAmount}</p>
                      <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                  
                  {order.slipImage && (
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-2">สลิปการโอนเงิน:</p>
                      <img 
                        src={order.slipImage} 
                        alt="สลิปการโอนเงิน" 
                        className="w-32 h-40 object-contain border rounded-lg bg-white"
                      />
                    </div>
                  )}
                  
                  <div className="flex space-x-3">
                    <button
                      onClick={() => confirmPayment(order.id)}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>ยืนยันการชำระเงิน</span>
                    </button>
                    
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                      ปฏิเสธ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <h3 className="text-lg font-bold text-gray-800 mb-4">ประสิทธิภาพวันนี้</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">อัตราการเสร็จสิ้น</span>
              <span className="font-bold text-green-600">
                {stats.todayOrders > 0 
                  ? Math.round((stats.completedOrders / stats.todayOrders) * 100)
                  : 0
                }%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">ค่าเฉลี่ยต่อออเดอร์</span>
              <span className="font-bold text-gray-800">
                ฿{stats.completedOrders > 0 
                  ? Math.round(stats.todayRevenue / stats.completedOrders)
                  : 0
                }
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">สถานะร้าน</span>
              <span className={`flex items-center space-x-1 font-medium ${
                restaurant?.isOpen ? 'text-green-600' : 'text-red-600'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  restaurant?.isOpen ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                <span>{restaurant?.isOpen ? 'เปิด' : 'ปิด'}</span>
              </span>
            </div>
          </div>
        </div>

        
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-sm border">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-800">ออเดอร์ล่าสุด</h3>
            <button className="text-green-600 hover:text-green-700 font-medium">
              ดูทั้งหมด
            </button>
          </div>
        </div>
        
        <div className="p-6">
          {recentOrders.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">ยังไม่มีออเดอร์</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.slice(0, 5).map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Package className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{order.orderNumber}</p>
                      <p className="text-sm text-gray-600">{order.customerName}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="font-bold text-gray-800">฿{order.totalAmount}</p>
                      <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {statusLabels[order.status]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <h3 className="text-lg font-bold text-gray-800 mb-4">การดำเนินการด่วน</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <button 
            onClick={() => window.location.href = '/restaurant/orders'}
            className="flex flex-col items-center p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors"
          >
            <Package className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-blue-700">จัดการออเดอร์</span>
          </button>
          
          <button 
            onClick={() => window.location.href = '/restaurant/menu'}
            className="flex flex-col items-center p-4 bg-green-50 rounded-xl hover:bg-green-100 transition-colors"
          >
            <ShoppingBag className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-green-700">จัดการเมนู</span>
          </button>
          
          <button 
            onClick={() => window.location.href = '/restaurant/sales'}
            className="flex flex-col items-center p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors"
          >
            <TrendingUp className="w-8 h-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium text-orange-700">รายงานยอดขาย</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;