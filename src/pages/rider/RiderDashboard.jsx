// src/pages/rider/RiderDashboard.jsx
import React, { useState, useEffect } from "react";
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  doc,
  updateDoc,
  Timestamp
} from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../AuthContext";
import { useNavigate } from "react-router-dom";
import { 
  Package, 
  MapPin, 
  Clock, 
  CheckCircle, 
  Phone,
  Navigation,
  AlertCircle,
  Truck,
  User,
  Bell,
  TrendingUp,
  DollarSign,
  Star,
  Power,
  Eye,
  MessageCircle
} from "lucide-react";

// Define constants that were missing
const ORDER_STATUSES = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  COOKING: 'cooking',
  READY: 'ready',
  DELIVERING: 'delivering',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  cooking: 'bg-orange-100 text-orange-800',
  ready: 'bg-green-100 text-green-800',
  delivering: 'bg-purple-100 text-purple-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800'
};

const STATUS_LABELS = {
  pending: 'รอยืนยัน',
  accepted: 'รับออเดอร์แล้ว',
  cooking: 'กำลังทำ',
  ready: 'พร้อมส่ง',
  delivering: 'กำลังส่ง',
  completed: 'เสร็จสิ้น',
  cancelled: 'ยกเลิก'
};

// OrderService mock (replace with your actual service)
const OrderService = {
  updateOrderStatus: async (orderId, status, additionalData = {}) => {
    try {
      await updateDoc(doc(db, "orders", orderId), {
        status: status,
        ...additionalData,
        updatedAt: Timestamp.now()
      });
      return true;
    } catch (error) {
      console.error("Error updating order status:", error);
      throw new Error("ไม่สามารถอัปเดตสถานะออเดอร์ได้");
    }
  },

  completeDelivery: async (orderId, riderId) => {
    try {
      await updateDoc(doc(db, "orders", orderId), {
        status: ORDER_STATUSES.COMPLETED,
        completedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });

      // Update rider status back to available
      await updateDoc(doc(db, "users", riderId), {
        status: "available",
        currentOrderId: null,
        updatedAt: Timestamp.now()
      });
      
      return true;
    } catch (error) {
      console.error("Error completing delivery:", error);
      throw new Error("ไม่สามารถทำการส่งของให้เสร็จสิ้นได้");
    }
  },

  formatTimestamp: (timestamp) => {
    if (!timestamp) return '';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleString('th-TH', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return '';
    }
  }
};

const RiderDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State management
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [riderStatus, setRiderStatus] = useState('available');
  const [currentOrder, setCurrentOrder] = useState(null);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [todayStats, setTodayStats] = useState({
    deliveries: 0,
    earnings: 0,
    rating: 0,
    onlineTime: 0
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    if (!user?.id) return;

    // ดึงออเดอร์ที่มอบหมายให้ไรเดอร์
    const assignedOrdersQuery = query(
      collection(db, "orders"),
      where("riderId", "==", user.id),
      where("status", "in", [ORDER_STATUSES.DELIVERING]),
      orderBy("createdAt", "desc")
    );

    const unsubscribeAssigned = onSnapshot(assignedOrdersQuery, (snapshot) => {
      const assignedOrders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(assignedOrders);
      
      // หาออเดอร์ปัจจุบันที่กำลังส่ง
      const delivering = assignedOrders.find(o => o.status === ORDER_STATUSES.DELIVERING);
      setCurrentOrder(delivering || null);
    });

    // ดึงออเดอร์ที่พร้อมรับ (ไม่มีไรเดอร์)
    const availableOrdersQuery = query(
      collection(db, "orders"),
      where("status", "==", ORDER_STATUSES.READY),
      where("riderId", "==", null),
      orderBy("readyTime", "asc")
    );

    const unsubscribeAvailable = onSnapshot(availableOrdersQuery, (snapshot) => {
      const available = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAvailableOrders(available);
    });

    // ดึงการแจ้งเตือน
    const notificationsQuery = query(
      collection(db, "notifications"),
      where("riderId", "==", user.id),
      where("isRead", "==", false),
      orderBy("createdAt", "desc")
    );

    const unsubscribeNotifications = onSnapshot(notificationsQuery, (snapshot) => {
      const notificationsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setNotifications(notificationsList);
    });

    // ดึงสถิติวันนี้
    loadTodayStats();

    // ดึงสถานะไรเดอร์
    setRiderStatus(user.status || 'available');
    setLoading(false);

    return () => {
      unsubscribeAssigned();
      unsubscribeAvailable();
      unsubscribeNotifications();
    };
  }, [user?.id]);

  // โหลดสถิติของวันนี้
  const loadTodayStats = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const completedOrdersQuery = query(
        collection(db, "orders"),
        where("riderId", "==", user.id),
        where("status", "==", ORDER_STATUSES.COMPLETED),
        where("completedAt", ">=", Timestamp.fromDate(today))
      );

      const unsubscribeStats = onSnapshot(completedOrdersQuery, (snapshot) => {
        const completedOrders = snapshot.docs.map(doc => doc.data());
        
        const stats = {
          deliveries: completedOrders.length,
          earnings: completedOrders.reduce((sum, order) => sum + (order.deliveryFee || 25), 0),
          rating: user.rating || 4.8,
          onlineTime: calculateOnlineTime()
        };
        
        setTodayStats(stats);
      });

      return unsubscribeStats;
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  // คำนวณเวลาออนไลน์ (mock)
  const calculateOnlineTime = () => {
    if (riderStatus === 'available') {
      return Math.floor(Math.random() * 8) + 1; // 1-8 ชั่วโมง
    }
    return 0;
  };

  // เปลี่ยนสถานะไรเดอร์
  const toggleRiderStatus = async () => {
    if (currentOrder) {
      alert('ไม่สามารถเปลี่ยนสถานะได้ขณะกำลังส่งออเดอร์');
      return;
    }

    const newStatus = riderStatus === 'available' ? 'offline' : 'available';
    setActionLoading('status');
    
    try {
      await updateDoc(doc(db, "users", user.id), {
        status: newStatus,
        updatedAt: Timestamp.now()
      });
      setRiderStatus(newStatus);
      alert(`เปลี่ยนสถานะเป็น ${newStatus === 'available' ? 'พร้อมรับงาน' : 'ออฟไลน์'} แล้ว`);
    } catch (error) {
      console.error("Error updating status:", error);
      alert('ไม่สามารถเปลี่ยนสถานะได้');
    } finally {
      setActionLoading(null);
    }
  };

  // รับออเดอร์
  const acceptOrder = async (orderId) => {
    if (currentOrder) {
      alert('คุณมีออเดอร์ที่กำลังส่งอยู่แล้ว');
      return;
    }

    setActionLoading(orderId);
    try {
      await OrderService.updateOrderStatus(orderId, ORDER_STATUSES.DELIVERING, {
        riderId: user.id,
        riderName: user.name,
        riderPhone: user.phone,
        deliveryStartTime: Timestamp.now()
      });

      // อัปเดตสถานะไรเดอร์
      await updateDoc(doc(db, "users", user.id), {
        status: "busy",
        currentOrderId: orderId,
        updatedAt: Timestamp.now()
      });

      alert('รับออเดอร์เรียบร้อย เริ่มการส่งของ');
    } catch (error) {
      alert(error.message);
    } finally {
      setActionLoading(null);
    }
  };

  // เสร็จสิ้นการส่ง
  const completeDelivery = async (orderId) => {
    const confirm = window.confirm('ยืนยันการส่งของเสร็จสิ้นหรือไม่?');
    if (!confirm) return;

    setActionLoading(orderId);
    try {
      await OrderService.completeDelivery(orderId, user.id);
      alert('ส่งของเสร็จสิ้นเรียบร้อย');
    } catch (error) {
      alert(error.message);
    } finally {
      setActionLoading(null);
    }
  };

  // อ่านการแจ้งเตือน
  const markNotificationAsRead = async (notificationId) => {
    try {
      await updateDoc(doc(db, "notifications", notificationId), {
        isRead: true,
        readAt: Timestamp.now()
      });
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  // อ่านการแจ้งเตือนทั้งหมด
  const markAllNotificationsAsRead = async () => {
    try {
      const updatePromises = notifications.map(notification =>
        updateDoc(doc(db, "notifications", notification.id), {
          isRead: true,
          readAt: Timestamp.now()
        })
      );
      await Promise.all(updatePromises);
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">แดชบอร์ดไรเดอร์</h1>
            <p className="text-gray-600">สวัสดี {user?.name}</p>
          </div>

          {/* Status Toggle */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium">สถานะ:</span>
              <button
                onClick={toggleRiderStatus}
                disabled={!!currentOrder || actionLoading === 'status'}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center space-x-2 ${
                  riderStatus === 'available'
                    ? 'bg-green-100 text-green-800 hover:bg-green-200'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                } ${(currentOrder || actionLoading === 'status') ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {actionLoading === 'status' ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Power className="w-4 h-4" />
                )}
                <span>
                  {riderStatus === 'available' ? 'พร้อมรับงาน' : 'ออฟไลน์'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatsCard
            title="ส่งแล้ววันนี้"
            value={todayStats.deliveries}
            unit="ออเดอร์"
            icon={<Package className="w-6 h-6" />}
            color="text-blue-600"
            bgColor="bg-blue-50"
          />
          <StatsCard
            title="รายได้วันนี้"
            value={todayStats.earnings}
            unit="บาท"
            icon={<DollarSign className="w-6 h-6" />}
            color="text-green-600"
            bgColor="bg-green-50"
          />
          <StatsCard
            title="คะแนนเฉลี่ย"
            value={todayStats.rating.toFixed(1)}
            unit="⭐"
            icon={<Star className="w-6 h-6" />}
            color="text-yellow-600"
            bgColor="bg-yellow-50"
          />
          <StatsCard
            title="เวลาออนไลน์"
            value={todayStats.onlineTime}
            unit="ชั่วโมง"
            icon={<Clock className="w-6 h-6" />}
            color="text-purple-600"
            bgColor="bg-purple-50"
          />
        </div>

        {/* Current Order */}
        {currentOrder && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-blue-800 flex items-center space-x-2">
                <Truck className="w-5 h-5" />
                <span>ออเดอร์ปัจจุบัน</span>
              </h2>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[currentOrder.status]}`}>
                {STATUS_LABELS[currentOrder.status]}
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Order Info */}
              <div>
                <h3 className="font-medium text-gray-800 mb-3">ข้อมูลออเดอร์</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">หมายเลข:</span>
                    <span className="font-medium">{currentOrder.orderNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">ร้าน:</span>
                    <span className="font-medium">{currentOrder.restaurantName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">ลูกค้า:</span>
                    <span className="font-medium">{currentOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">โทรศัพท์:</span>
                    <a 
                      href={`tel:${currentOrder.customerPhone}`}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      {currentOrder.customerPhone}
                    </a>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">มูลค่า:</span>
                    <span className="font-bold text-green-600">฿{currentOrder.totalAmount}</span>
                  </div>
                </div>
              </div>

              {/* Delivery Info */}
              <div>
                <h3 className="font-medium text-gray-800 mb-3">ที่อยู่จัดส่ง</h3>
                <div className="flex items-start space-x-2 text-sm text-gray-600 mb-4">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{currentOrder.customerAddress}</span>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => navigate(`/rider/order/${currentOrder.id}`)}
                    className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>ดูรายละเอียด</span>
                  </button>
                  
                  <button
                    onClick={() => navigate(`/rider/map/${currentOrder.id}`)}
                    className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm transition-colors"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>เปิดแผนที่</span>
                  </button>
                  
                  <a
                    href={`tel:${currentOrder.customerPhone}`}
                    className="flex items-center space-x-2 bg-orange-600 hover:bg-orange-700 text-white px-3 py-2 rounded-lg text-sm transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>โทรหาลูกค้า</span>
                  </a>
                  
                  <button
                    onClick={() => completeDelivery(currentOrder.id)}
                    disabled={actionLoading === currentOrder.id}
                    className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
                  >
                    {actionLoading === currentOrder.id ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    <span>ส่งเสร็จแล้ว</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Available Orders */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center space-x-2">
                    <Package className="w-5 h-5 text-green-600" />
                    <span>ออเดอร์ที่พร้อมรับ</span>
                  </h2>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    {availableOrders.length} ออเดอร์
                  </span>
                </div>
                <p className="text-gray-600 text-sm mt-1">ออเดอร์ที่ร้านอาหารทำเสร็จแล้วและรอไรเดอร์</p>
              </div>

              <div className="p-6">
                {riderStatus !== 'available' && (
                  <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="w-5 h-5 text-yellow-600" />
                      <p className="text-yellow-800 font-medium">
                        คุณออฟไลน์อยู่ กรุณาเปลี่ยนสถานะเป็น "พร้อมรับงาน" เพื่อรับออเดอร์
                      </p>
                    </div>
                  </div>
                )}

                {availableOrders.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">ไม่มีออเดอร์ที่พร้อมรับในขณะนี้</p>
                    <p className="text-gray-400 text-sm mt-1">กรุณารอสักครู่ หรือตรวจสอบใหม่อีกครั้ง</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {availableOrders.map(order => (
                      <AvailableOrderCard
                        key={order.id}
                        order={order}
                        onAccept={() => acceptOrder(order.id)}
                        canAccept={!currentOrder && riderStatus === 'available'}
                        isLoading={actionLoading === order.id}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Notifications */}
            <div className="bg-white rounded-2xl shadow-sm border">
              <div className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-gray-800 flex items-center space-x-2">
                    <Bell className="w-4 h-4 text-orange-600" />
                    <span>การแจ้งเตือน</span>
                  </h3>
                  {notifications.length > 0 && (
                    <button
                      onClick={markAllNotificationsAsRead}
                      className="text-blue-600 hover:text-blue-700 text-sm"
                    >
                      อ่านทั้งหมด
                    </button>
                  )}
                </div>
              </div>
              
              <div className="p-4">
                {notifications.length === 0 ? (
                  <div className="text-center py-4">
                    <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">ไม่มีการแจ้งเตือนใหม่</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {notifications.map(notification => (
                      <div
                        key={notification.id}
                        className="p-3 bg-orange-50 border border-orange-200 rounded-lg cursor-pointer hover:bg-orange-100 transition-colors"
                        onClick={() => markNotificationAsRead(notification.id)}
                      >
                        <h4 className="font-medium text-orange-800 text-sm">{notification.title}</h4>
                        <p className="text-orange-700 text-xs mt-1">{notification.message}</p>
                        <p className="text-orange-600 text-xs mt-1">
                          {OrderService.formatTimestamp(notification.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-sm border p-4">
              <h3 className="font-bold text-gray-800 mb-4">เมนูด่วน</h3>
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/rider/history')}
                  className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700">ประวัติการส่ง</span>
                </button>
                
                <button
                  onClick={() => navigate('/rider/profile')}
                  className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <User className="w-5 h-5 text-green-600" />
                  <span className="text-gray-700">ข้อมูลส่วนตัว</span>
                </button>
                
                <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors">
                  <MessageCircle className="w-5 h-5 text-purple-600" />
                  <span className="text-gray-700">ติดต่อสนับสนุน</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Stats Card Component
const StatsCard = ({ title, value, unit, icon, color, bgColor }) => (
  <div className={`${bgColor} rounded-xl p-4 border`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className={`text-2xl font-bold ${color}`}>
          {typeof value === 'number' && value >= 1000 
            ? `${(value / 1000).toFixed(1)}k` 
            : value
          } <span className="text-sm font-normal">{unit}</span>
        </p>
      </div>
      <div className={color}>
        {icon}
      </div>
    </div>
  </div>
);

// Available Order Card Component
const AvailableOrderCard = ({ order, onAccept, canAccept, isLoading }) => {
  const waitingTime = order.readyTime 
    ? Math.max(0, Math.floor((Date.now() - order.readyTime.toDate()) / 60000))
    : 0;

  return (
    <div className="border rounded-xl p-4 hover:shadow-md transition-shadow bg-white">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-bold text-gray-800">{order.orderNumber}</h4>
          <p className="text-sm text-gray-600">{order.restaurantName}</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-green-600">฿{order.totalAmount}</p>
          <p className="text-xs text-gray-500">
            รอ {waitingTime} นาทีแล้ว
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
        <div>
          <p className="text-gray-600">ลูกค้า: <span className="font-medium">{order.customerName}</span></p>
          <p className="text-gray-600">โทร: <span className="font-medium">{order.customerPhone}</span></p>
        </div>
        <div>
          <p className="text-gray-600">รายการ: <span className="font-medium">{order.items?.length || 0} รายการ</span></p>
          <p className="text-gray-600">ค่าส่ง: <span className="font-medium text-green-600">฿{order.deliveryFee || 25}</span></p>
        </div>
      </div>

      <div className="flex items-start space-x-2 text-sm text-gray-600 mb-4">
        <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <span className="line-clamp-2">{order.customerAddress}</span>
      </div>

      <button
        onClick={onAccept}
        disabled={!canAccept || isLoading}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white py-2 px-4 rounded-lg font-medium transition-colors disabled:cursor-not-allowed flex items-center justify-center space-x-2"
      >
        {isLoading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>กำลังรับออเดอร์...</span>
          </>
        ) : (
          <>
            <CheckCircle className="w-4 h-4" />
            <span>{canAccept ? 'รับออเดอร์' : 'ไม่สามารถรับได้'}</span>
          </>
        )}
      </button>
    </div>
  );
};

export default RiderDashboard;