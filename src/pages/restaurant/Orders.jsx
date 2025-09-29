// src/pages/restaurant/Orders.jsx
import React, { useState, useEffect } from "react";
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  doc,
  updateDoc,
  Timestamp,
  getDocs,
  limit
} from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../AuthContext";
import { 
  Clock, 
  CheckCircle, 
  Package, 
  Truck,
  RefreshCw,
  Search,
  User,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
  AlertCircle
} from "lucide-react";

// กำหนดค่าคงที่ในไฟล์
const ORDER_STATUSES = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  COOKING: 'cooking',
  READY: 'ready',
  DELIVERING: 'delivering',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

const STATUS_LABELS = {
  [ORDER_STATUSES.PENDING]: 'รอยืนยัน',
  [ORDER_STATUSES.ACCEPTED]: 'รับออเดอร์แล้ว',
  [ORDER_STATUSES.COOKING]: 'กำลังทำ',
  [ORDER_STATUSES.READY]: 'พร้อมส่ง',
  [ORDER_STATUSES.DELIVERING]: 'กำลังส่ง',
  [ORDER_STATUSES.COMPLETED]: 'เสร็จสิ้น',
  [ORDER_STATUSES.CANCELLED]: 'ยกเลิก'
};

const STATUS_COLORS = {
  [ORDER_STATUSES.PENDING]: 'bg-yellow-100 text-yellow-800',
  [ORDER_STATUSES.ACCEPTED]: 'bg-green-100 text-green-800',
  [ORDER_STATUSES.COOKING]: 'bg-orange-100 text-orange-800',
  [ORDER_STATUSES.READY]: 'bg-purple-100 text-purple-800',
  [ORDER_STATUSES.DELIVERING]: 'bg-indigo-100 text-indigo-800',
  [ORDER_STATUSES.COMPLETED]: 'bg-gray-100 text-gray-800',
  [ORDER_STATUSES.CANCELLED]: 'bg-red-100 text-red-800'
};

const RestaurantOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTab, setSelectedTab] = useState('pending');
  const [processingOrder, setProcessingOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    console.log("RestaurantOrders: Effect started");
    console.log("User data:", user);

    // ตรวจสอบ user ก่อน
    if (!user) {
      console.log("No user found");
      setError("ไม่พบข้อมูลผู้ใช้");
      setLoading(false);
      return;
    }

    // หา restaurantId
    const restaurantId = user.restaurantId || user.id || 'rest1';
    console.log("Using restaurant ID:", restaurantId);

    if (!restaurantId || restaurantId === 'undefined') {
      console.log("Invalid restaurant ID");
      setError("ไม่พบ Restaurant ID");
      setLoading(false);
      return;
    }

    // ทดสอบการเชื่อมต่อ Firestore ก่อน
    const testConnection = async () => {
      try {
        console.log("Testing Firestore connection...");
        const testQuery = query(collection(db, "orders"), limit(1));
        const snapshot = await getDocs(testQuery);
        console.log("Firestore connection successful. Sample docs:", snapshot.docs.length);
        return true;
      } catch (err) {
        console.error("Firestore connection failed:", err);
        setError("ไม่สามารถเชื่อมต่อฐานข้อมูลได้: " + err.message);
        setLoading(false);
        return false;
      }
    };

    const setupListener = async () => {
      // ทดสอบการเชื่อมต่อก่อน
      const connectionOk = await testConnection();
      if (!connectionOk) return;

      try {
        console.log("Setting up orders listener for restaurant:", restaurantId);

        // ฟังการเปลี่ยนแปลงของออเดอร์แบบ real-time
        const q = query(
          collection(db, "orders"),
          where("restaurantId", "==", restaurantId),
          orderBy("createdAt", "desc")
        );

        const unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            console.log("Orders snapshot received. Docs count:", snapshot.docs.length);
            
            const ordersList = snapshot.docs.map(doc => {
              const data = doc.data();
              console.log("Order data:", doc.id, data);
              return {
                id: doc.id,
                ...data
              };
            });

            console.log("Processed orders:", ordersList);
            setOrders(ordersList);
            setLoading(false);
            setError(null);
          },
          (error) => {
            console.error("Error in orders snapshot:", error);
            setError("เกิดข้อผิดพลาดในการดึงข้อมูล: " + error.message);
            setLoading(false);
          }
        );

        // ตั้ง timeout เพื่อหยุด loading หากใช้เวลานาน
        const timeoutId = setTimeout(() => {
          console.log("Loading timeout reached");
          setLoading(false);
          if (orders.length === 0) {
            setError("การโหลดข้อมูลใช้เวลานานเกินไป หรือไม่มีออเดอร์ในระบบ");
          }
        }, 15000);

        return () => {
          console.log("Cleaning up orders listener");
          unsubscribe();
          clearTimeout(timeoutId);
        };
      } catch (err) {
        console.error("Error setting up listener:", err);
        setError("ไม่สามารถตั้งค่า listener ได้: " + err.message);
        setLoading(false);
      }
    };

    setupListener();
  }, [user]);

  // ฟังก์ชันช่วยเหลือสำหรับกรองออเดอร์
  const getPendingOrders = (orders) => {
    return orders.filter(order => 
      order.status === ORDER_STATUSES.PENDING
    );
  };

  const getActiveOrders = (orders) => {
    return orders.filter(order => 
      order.status === ORDER_STATUSES.ACCEPTED ||
      order.status === ORDER_STATUSES.COOKING
    );
  };

  const getReadyOrders = (orders) => {
    return orders.filter(order => 
      order.status === ORDER_STATUSES.READY ||
      order.status === ORDER_STATUSES.DELIVERING
    );
  };

  const getOrdersByStatus = (orders, status) => {
    return orders.filter(order => order.status === status);
  };

  // อัปเดตสถานะออเดอร์
  const updateOrderStatus = async (orderId, newStatus) => {
    console.log("Updating order status:", orderId, "to", newStatus);
    setProcessingOrder(orderId);
    
    try {
      const orderRef = doc(db, "orders", orderId);
      const updateData = {
        status: newStatus,
        updatedAt: Timestamp.now()
      };

      // เพิ่มข้อมูลเพิ่มเติมตามสถานะ
      if (newStatus === ORDER_STATUSES.COOKING) {
        updateData.cookingStartTime = Timestamp.now();
      } else if (newStatus === ORDER_STATUSES.READY) {
        updateData.readyTime = Timestamp.now();
      } else if (newStatus === ORDER_STATUSES.DELIVERING) {
        updateData.deliveryStartTime = Timestamp.now();
      }

      await updateDoc(orderRef, updateData);
      
      console.log("Order status updated successfully");
      alert(`อัปเดตสถานะเป็น "${STATUS_LABELS[newStatus]}" เรียบร้อยแล้ว`);
    } catch (error) {
      console.error("Error updating order status:", error);
      alert("เกิดข้อผิดพลาดในการอัปเดตสถานะ: " + error.message);
    } finally {
      setProcessingOrder(null);
    }
  };

  // กรองออเดอร์ตามแท็บและการค้นหา
  const getFilteredOrders = () => {
    let filtered = orders;

    // กรองตามแท็บ
    switch (selectedTab) {
      case 'pending':
        filtered = getPendingOrders(orders);
        break;
      case 'cooking':
        filtered = getActiveOrders(orders);
        break;
      case 'ready':
        filtered = getReadyOrders(orders);
        break;
      case 'completed':
        filtered = orders.filter(order => 
          order.status === ORDER_STATUSES.COMPLETED ||
          order.status === ORDER_STATUSES.CANCELLED
        );
        break;
      default:
        filtered = orders;
    }

    // กรองตามการค้นหา
    if (searchTerm.trim()) {
      filtered = filtered.filter(order =>
        order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerPhone?.includes(searchTerm)
      );
    }

    return filtered;
  };

  const filteredOrders = getFilteredOrders();

  // นับจำนวนออเดอร์ตามสถานะ
  const orderCounts = {
    pending: getPendingOrders(orders).length,
    cooking: getActiveOrders(orders).length,
    ready: getReadyOrders(orders).length,
    delivering: getOrdersByStatus(orders, ORDER_STATUSES.DELIVERING).length
  };

  const formatTimestamp = (timestamp) => {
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
      console.error("Error formatting timestamp:", error);
      return timestamp.toString();
    }
  };

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">เกิดข้อผิดพลาด</h2>
          <p className="text-red-600 mb-4 text-sm">{error}</p>
          <div className="space-y-2">
            <button
              onClick={() => {
                setError(null);
                setLoading(true);
                window.location.reload();
              }}
              className="w-full bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              ลองใหม่
            </button>
            <p className="text-xs text-gray-500">
              หรือตรวจสอบ Console (F12) เพื่อดูรายละเอียดข้อผิดพลาด
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลดออเดอร์จากฐานข้อมูล...</p>
          <p className="text-sm text-gray-500 mt-2">กรุณารอสักครู่</p>
          <div className="mt-4 text-xs text-gray-400">
            <p>ระบบกำลังตรวจสอบการเชื่อมต่อ Firebase</p>
            <p>Restaurant ID: {user?.restaurantId || user?.id || 'กำลังตรวจสอบ...'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">จัดการออเดอร์</h1>
          <p className="text-gray-600">
            ออเดอร์ทั้งหมด: {orders.length} รายการ
            {filteredOrders.length !== orders.length && ` (กำลังแสดง: ${filteredOrders.length})`}
          </p>
          <p className="text-xs text-gray-500">
            Restaurant ID: {user?.restaurantId || user?.id || 'rest1'}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Auto Refresh Toggle */}
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded"
            />
            <span>อัปเดตอัตโนมัติ</span>
          </label>

          {/* Manual Refresh */}
          <button
            onClick={() => window.location.reload()}
            className="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="text-sm">รีเฟรช</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard
          title="รอยืนยัน"
          count={orderCounts.pending}
          color="text-yellow-600"
          icon={<Clock className="w-6 h-6" />}
          onClick={() => setSelectedTab('pending')}
          isActive={selectedTab === 'pending'}
        />
        <SummaryCard
          title="กำลังทำ"
          count={orderCounts.cooking}
          color="text-orange-600"
          icon={<Package className="w-6 h-6" />}
          onClick={() => setSelectedTab('cooking')}
          isActive={selectedTab === 'cooking'}
        />
        <SummaryCard
          title="พร้อมส่ง"
          count={orderCounts.ready}
          color="text-purple-600"
          icon={<CheckCircle className="w-6 h-6" />}
          onClick={() => setSelectedTab('ready')}
          isActive={selectedTab === 'ready'}
        />
        <SummaryCard
          title="กำลังส่ง"
          count={orderCounts.delivering}
          color="text-blue-600"
          icon={<Truck className="w-6 h-6" />}
          onClick={() => setSelectedTab('ready')}
          isActive={selectedTab === 'ready'}
        />
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg p-4 border">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหาด้วยหมายเลขออเดอร์, ชื่อลูกค้า, หรือเบอร์โทร..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            {[
              { key: 'pending', label: 'รอยืนยัน', color: 'text-yellow-600' },
              { key: 'cooking', label: 'กำลังทำ', color: 'text-orange-600' },
              { key: 'ready', label: 'พร้อมส่ง', color: 'text-purple-600' },
              { key: 'completed', label: 'เสร็จสิ้น', color: 'text-gray-600' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setSelectedTab(tab.key)}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  selectedTab === tab.key
                    ? 'bg-white shadow-sm text-gray-800'
                    : `hover:bg-gray-200 ${tab.color}`
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-800 mb-2">
              {searchTerm ? 'ไม่พบออเดอร์ที่ค้นหา' : 'ไม่มีออเดอร์ในหมวดนี้'}
            </h3>
            <p className="text-gray-600">
              {searchTerm && (
                <>
                  ไม่พบออเดอร์ที่ตรงกับ "{searchTerm}"
                  <button
                    onClick={() => setSearchTerm('')}
                    className="ml-2 text-blue-600 hover:text-blue-700"
                  >
                    ล้างการค้นหา
                  </button>
                </>
              )}
              {!searchTerm && selectedTab === 'pending' && 'ยังไม่มีออเดอร์ใหม่เข้ามา'}
              {!searchTerm && selectedTab === 'cooking' && 'ไม่มีออเดอร์ที่กำลังทำอยู่'}
              {!searchTerm && selectedTab === 'ready' && 'ไม่มีออเดอร์ที่พร้อมส่ง'}
              {!searchTerm && selectedTab === 'completed' && 'ไม่มีออเดอร์ที่เสร็จสิ้นแล้ว'}
            </p>
            <div className="mt-4 text-sm text-gray-500">
              <p>กำลังค้นหาในฐานข้อมูล Collection: "orders"</p>
              <p>กรองด้วย restaurantId: "{user?.restaurantId || user?.id || 'rest1'}"</p>
            </div>
          </div>
        ) : (
          <>
            {/* Results Summary */}
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>
                แสดง {filteredOrders.length} ออเดอร์
                {searchTerm && ` จากการค้นหา "${searchTerm}"`}
              </span>
              <span>
                อัปเดตล่าสุด: {new Date().toLocaleTimeString('th-TH')}
              </span>
            </div>

            {/* Order Cards */}
            {filteredOrders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                isProcessing={processingOrder === order.id}
                onUpdateStatus={updateOrderStatus}
                formatTimestamp={formatTimestamp}
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
};

// Summary Card Component
const SummaryCard = ({ title, count, color, icon, onClick, isActive = false }) => (
  <div 
    className={`bg-white rounded-lg p-4 border cursor-pointer transition-all hover:shadow-md ${
      isActive ? 'ring-2 ring-blue-500 border-blue-500' : 'hover:border-gray-300'
    }`}
    onClick={onClick}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className={`text-2xl font-bold ${color}`}>{count}</p>
        <p className="text-xs text-gray-500 mt-1">
          {count > 0 ? 'ต้องดำเนินการ' : 'ไม่มีรายการ'}
        </p>
      </div>
      <div className={color}>
        {icon}
      </div>
    </div>
  </div>
);

// Order Card Component
const OrderCard = ({ order, isProcessing, onUpdateStatus, formatTimestamp }) => {
  const [showDetails, setShowDetails] = useState(false);

  const getActionButtons = () => {
    const buttons = [];

    if (order.status === ORDER_STATUSES.PENDING) {
      buttons.push(
        <button
          key="accept"
          onClick={() => onUpdateStatus(order.id, ORDER_STATUSES.COOKING)}
          disabled={isProcessing}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {isProcessing ? 'กำลังยืนยัน...' : 'ยืนยันและเริ่มทำ'}
        </button>
      );
    }

    if (order.status === ORDER_STATUSES.COOKING) {
      buttons.push(
        <button
          key="ready"
          onClick={() => onUpdateStatus(order.id, ORDER_STATUSES.READY)}
          disabled={isProcessing}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {isProcessing ? 'กำลังเสร็จสิ้น...' : 'ทำเสร็จแล้ว'}
        </button>
      );
    }

    return buttons;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-bold text-gray-800">
            {order.orderNumber}
          </h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[order.status]}`}>
            {STATUS_LABELS[order.status]}
          </span>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-green-600">฿{order.totalAmount}</p>
          <p className="text-sm text-gray-500">
            {formatTimestamp(order.createdAt)}
          </p>
        </div>
      </div>

      {/* Customer Info */}
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-gray-500" />
          <span className="text-sm">
            <strong>{order.customerName}</strong>
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <Phone className="w-4 h-4 text-gray-500" />
          <span className="text-sm">{order.customerPhone}</span>
        </div>
      </div>

      {/* Order Items Preview */}
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-gray-700">รายการอาหาร ({order.items?.length || 0} รายการ)</h4>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span className="text-sm">
              {showDetails ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด'}
            </span>
            {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
        
        <div className="mt-2 text-sm text-gray-600">
          {order.items?.slice(0, 2).map((item, index) => (
            <span key={index}>
              {item.name} x{item.quantity}
              {index < Math.min(1, order.items.length - 1) && ', '}
            </span>
          ))}
          {order.items?.length > 2 && ` และอีก ${order.items.length - 2} รายการ`}
        </div>
      </div>

      {/* Detailed Items */}
      {showDetails && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-3">
            {order.items?.map((item, index) => (
              <div key={index} className="flex justify-between items-start">
                <div className="flex-1">
                  <h5 className="font-medium">{item.name}</h5>
                  <p className="text-sm text-gray-600">฿{item.price} x {item.quantity}</p>
                </div>
                <p className="text-green-600 font-bold">฿{item.total}</p>
              </div>
            ))}
            
            <div className="border-t pt-3 mt-3">
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-700">ที่อยู่จัดส่ง:</p>
                  <p className="text-sm text-gray-600">{order.customerAddress}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        {getActionButtons()}
      </div>
    </div>
  );
};

export default RestaurantOrders;