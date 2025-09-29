import React, { useState, useEffect } from 'react';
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
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { 
  Clock, 
  CheckCircle, 
  X, 
  Eye, 
  DollarSign,
  User,
  MapPin,
  Phone,
  AlertCircle,
  Package,
  RefreshCw
} from 'lucide-react';

const OrderManagement = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetail, setShowOrderDetail] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.id) {
      setError("ไม่พบข้อมูลผู้ใช้");
      setLoading(false);
      return;
    }

    console.log("Starting to load orders for restaurant:", user.id);

    // ทดสอบการเชื่อมต่อ Firestore ก่อน
    const testConnection = async () => {
      try {
        console.log("Testing Firestore connection...");
        const testQuery = query(collection(db, "orders"), limit(1));
        const snapshot = await getDocs(testQuery);
        console.log("Firestore connection successful. Sample docs count:", snapshot.docs.length);
        
        // ดูข้อมูลตัวอย่าง
        if (snapshot.docs.length > 0) {
          console.log("Sample order data:", snapshot.docs[0].data());
        }
      } catch (err) {
        console.error("Firestore connection test failed:", err);
        setError("ไม่สามารถเชื่อมต่อฐานข้อมูลได้: " + err.message);
        setLoading(false);
        return false;
      }
      return true;
    };

    const loadOrders = async () => {
      // ทดสอบการเชื่อมต่อก่อน
      const connectionOk = await testConnection();
      if (!connectionOk) return;

      try {
        // สร้าง query สำหรับดึงออเดอร์ของร้านนี้
        const restaurantId = user.restaurantId || user.id || 'rest1';
        console.log("Querying orders for restaurant ID:", restaurantId);

        const ordersQuery = query(
          collection(db, "orders"),
          where("restaurantId", "==", restaurantId),
          orderBy("createdAt", "desc")
        );

        console.log("Setting up real-time listener...");

        // ตั้งค่า real-time listener
        const unsubscribe = onSnapshot(
          ordersQuery,
          (snapshot) => {
            console.log("Received snapshot with", snapshot.docs.length, "documents");
            
            const ordersList = [];
            snapshot.docs.forEach(doc => {
              const data = doc.data();
              console.log("Order document:", doc.id, data);
              
              ordersList.push({
                id: doc.id,
                ...data
              });
            });

            console.log("Processed orders:", ordersList);
            setOrders(ordersList);
            setLoading(false);
            setError(null);
          },
          (err) => {
            console.error("Error in onSnapshot:", err);
            setError("เกิดข้อผิดพลาดในการดึงข้อมูล: " + err.message);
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
        }, 15000); // 15 วินาที

        // cleanup function
        return () => {
          console.log("Cleaning up listeners");
          unsubscribe();
          clearTimeout(timeoutId);
        };

      } catch (err) {
        console.error("Error setting up query:", err);
        setError("ไม่สามารถสร้าง query ได้: " + err.message);
        setLoading(false);
      }
    };

    loadOrders();
  }, [user?.id, user?.restaurantId]);

  const handleOrderAction = async (orderId, action) => {
    console.log("Handling order action:", { orderId, action });
    
    try {
      let updateData = {
        updatedAt: Timestamp.now()
      };

      switch (action) {
        case 'verify_payment':
          updateData.paymentStatus = 'verified';
          updateData.status = 'cooking'; // เปลี่ยนให้ไปทำอาหารเลย
          updateData.cookingStartTime = Timestamp.now();
          break;
        case 'reject_payment':
          updateData.paymentStatus = 'rejected';
          updateData.status = 'cancelled';
          break;
        case 'accept':
          updateData.status = 'cooking'; // เปลี่ยนให้ไปทำอาหารเลย
          updateData.cookingStartTime = Timestamp.now();
          break;
        case 'cancel':
          updateData.status = 'cancelled';
          break;
        case 'cooking':
          updateData.status = 'cooking';
          updateData.cookingStartTime = Timestamp.now();
          break;
        case 'ready':
          updateData.status = 'ready';
          updateData.readyTime = Timestamp.now();
          break;
        case 'delivering':
          updateData.status = 'delivering';
          updateData.deliveryStartTime = Timestamp.now();
          break;
        default:
          console.log('Unknown action:', action);
          return;
      }

      console.log("Updating order with data:", updateData);
      
      await updateDoc(doc(db, "orders", orderId), updateData);
      
      console.log("Order updated successfully");
      
      // แสดงข้อความสำเร็จ
      const actionMessages = {
        verify_payment: 'ยืนยันการชำระเงินและเริ่มทำอาหารแล้ว',
        reject_payment: 'ปฏิเสธการชำระเงินแล้ว',
        accept: 'รับออเดอร์และเริ่มทำอาหารแล้ว',
        cancel: 'ยกเลิกออเดอร์แล้ว',
        cooking: 'เริ่มทำอาหารแล้ว',
        ready: 'อาหารพร้อมส่งแล้ว',
        delivering: 'ส่งออกแล้ว'
      };
      
      if (actionMessages[action]) {
        alert(actionMessages[action]);
      }
      
    } catch (error) {
      console.error('Error updating order:', error);
      alert('ไม่สามารถอัปเดตออเดอร์ได้: ' + error.message);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
        return 'bg-blue-100 text-blue-800';
      case 'cooking':
        return 'bg-purple-100 text-purple-800';
      case 'ready':
        return 'bg-green-100 text-green-800';
      case 'delivering':
        return 'bg-indigo-100 text-indigo-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'รอยืนยัน';
      case 'accepted':
        return 'รับออเดอร์แล้ว';
      case 'cooking':
        return 'กำลังทำอาหาร';
      case 'ready':
        return 'พร้อมส่ง';
      case 'delivering':
        return 'กำลังส่ง';
      case 'completed':
        return 'เสร็จสิ้น';
      case 'cancelled':
        return 'ยกเลิกแล้ว';
      default:
        return status;
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    try {
      // Handle Firestore Timestamp
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleString('th-TH', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formatting timestamp:', error);
      return timestamp.toString();
    }
  };

  const getOrderStats = () => {
    const pendingPayment = orders.filter(o => o.paymentStatus === 'pending_verification').length;
    const confirmed = orders.filter(o => o.status === 'accepted').length;
    const cooking = orders.filter(o => o.status === 'cooking').length;
    const totalToday = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    
    return { pendingPayment, confirmed, cooking, totalToday };
  };

  const stats = getOrderStats();

  const OrderDetailModal = ({ order, onClose, onAction }) => {
    if (!order) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between rounded-t-2xl">
            <h2 className="text-xl font-bold text-gray-800">รายละเอียดออเดอร์</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Order Info */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">#{order.orderNumber || order.id}</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                  {getStatusText(order.status)}
                </span>
              </div>
              <p className="text-gray-600">สั่งเมื่อ: {formatTime(order.createdAt)}</p>
            </div>

            {/* Customer Info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="font-bold mb-3 flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>ข้อมูลลูกค้า</span>
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="font-medium">ชื่อ:</span>
                  <span>{order.customerName}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4" />
                  <span>{order.customerPhone}</span>
                </div>
                <div className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 mt-0.5" />
                  <span>{order.customerAddress}</span>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="mb-6">
              <h4 className="font-bold mb-3">รายการอาหาร</h4>
              <div className="space-y-3">
                {(order.items || []).map((item, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h5 className="font-medium">{item.name} x{item.quantity}</h5>
                      <span className="font-bold text-green-600">
                        ฿{item.total || item.totalPrice || (item.price * item.quantity)}
                      </span>
                    </div>
                    {item.spicyLevel && (
                      <p className="text-sm text-gray-600">🌶️ {item.spicyLevel}</p>
                    )}
                    {item.extras && item.extras.length > 0 && (
                      <p className="text-sm text-gray-600">
                        เพิ่ม: {item.extras.map(e => e.label).join(', ')}
                      </p>
                    )}
                    {item.specialNote && (
                      <p className="text-sm text-gray-600">
                        หมายเหตุ: {item.specialNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Info */}
            <div className="mb-6">
              <h4 className="font-bold mb-3 flex items-center space-x-2">
                <DollarSign className="w-4 h-4" />
                <span>ข้อมูลการชำระเงิน</span>
              </h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span>รวมเมนู:</span>
                    <span>฿{order.subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ค่าส่ง:</span>
                    <span>฿{order.deliveryFee}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>รวมทั้งหมด:</span>
                    <span className="text-green-600">฿{order.totalAmount}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    วิธีชำระ: {order.paymentMethod === 'transfer' ? 'โอนเงิน' : 'เงินสด'}
                  </span>
                  {order.paymentStatus === 'pending_verification' && (
                    <span className="text-yellow-600 text-sm">รอตรวจสอบ</span>
                  )}
                  {order.paymentStatus === 'verified' && (
                    <span className="text-green-600 text-sm">ยืนยันแล้ว</span>
                  )}
                  {order.paymentStatus === 'rejected' && (
                    <span className="text-red-600 text-sm">ปฏิเสธ</span>
                  )}
                </div>
              </div>
            </div>

            {/* Payment Slip */}
            {order.paymentMethod === 'transfer' && order.slipImage && (
              <div className="mb-6">
                <h4 className="font-bold mb-3">สลิปการโอนเงิน</h4>
                <div className="border rounded-lg p-4 text-center">
                  <img 
                    src={order.slipImage} 
                    alt="สลิปการโอนเงิน" 
                    className="w-full max-w-xs mx-auto h-auto rounded"
                  />
                </div>
              </div>
            )}

            {/* Special Instructions */}
            {order.specialInstructions && (
              <div className="mb-6">
                <h4 className="font-bold mb-3">หมายเหตุพิเศษ</h4>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-yellow-800">{order.specialInstructions}</p>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="sticky bottom-0 bg-white border-t px-6 py-4 rounded-b-2xl">
            {order.paymentStatus === 'pending_verification' && (
              <div className="flex space-x-3 mb-3">
                <button
                  onClick={() => {
                    onAction(order.id, 'verify_payment');
                    onClose();
                  }}
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  ยืนยันและทำอาหาร
                </button>
                <button
                  onClick={() => {
                    onAction(order.id, 'reject_payment');
                    onClose();
                  }}
                  className="flex-1 bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
                >
                  ปฏิเสธการชำระ
                </button>
              </div>
            )}
            
            {/* ลบส่วน accepted ออกเพราะจะข้ามไปที่ cooking เลย */}

            {order.status === 'cooking' && (
              <button
                onClick={() => {
                  onAction(order.id, 'ready');
                  onClose();
                }}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors mb-3"
              >
                อาหารพร้อมส่ง
              </button>
            )}

            {order.status === 'ready' && (
              <button
                onClick={() => {
                  onAction(order.id, 'delivering');
                  onClose();
                }}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors mb-3"
              >
                ส่งออกไปแล้ว
              </button>
            )}

            <button
              onClick={onClose}
              className="w-full border border-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              ปิด
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลดออเดอร์จากฐานข้อมูล...</p>
          <p className="text-sm text-gray-500 mt-2">กรุณารอสักครู่</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">จัดการออเดอร์</h1>
              <p className="text-gray-600 mt-1">
                ระบบดึงข้อมูลจาก Firebase Database • Restaurant ID: {user?.restaurantId || user?.id || 'rest1'}
              </p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>รีเฟรช</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">รอยืนยันการชำระ</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pendingPayment}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">รับออเดอร์แล้ว</p>
                <p className="text-3xl font-bold text-blue-600">{stats.confirmed}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">กำลังทำอาหาร</p>
                <p className="text-3xl font-bold text-purple-600">{stats.cooking}</p>
              </div>
              <Package className="w-8 h-8 text-purple-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">ยอดรวมวันนี้</p>
                <p className="text-3xl font-bold text-green-600">฿{stats.totalToday.toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="bg-white rounded-2xl shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold">ออเดอร์จาก Firebase ({orders.length} รายการ)</h2>
            <p className="text-sm text-gray-600 mt-1">
              อัปเดตแบบ Real-time จาก Firestore Database
            </p>
          </div>
          
          <div className="divide-y">
            {orders.length === 0 ? (
              <div className="p-12 text-center">
                <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">ไม่มีออเดอร์ในระบบ</h3>
                <p className="text-gray-600 mb-4">
                  ออเดอร์ใหม่จะแสดงที่นี่เมื่อลูกค้าสั่งอาหาร
                </p>
                <div className="text-sm text-gray-500 space-y-1">
                  <p>กำลังค้นหาในฐานข้อมูล Collection: "orders"</p>
                  <p>กรองด้วย restaurantId: "{user?.restaurantId || user?.id || 'rest1'}"</p>
                </div>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-3">
                        <h3 className="font-bold text-lg">#{order.orderNumber || order.id}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </span>
                        {order.paymentMethod === 'transfer' && order.paymentStatus === 'pending_verification' && (
                          <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">
                            รอตรวจสอบสลิป
                          </span>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>
                          <p className="font-medium text-gray-800">{order.customerName}</p>
                          <p className="flex items-center space-x-1">
                            <Phone className="w-3 h-3" />
                            <span>{order.customerPhone}</span>
                          </p>
                        </div>
                        
                        <div>
                          <p className="font-medium text-gray-800">รายการอาหาร</p>
                          <p>
                            {order.items ? 
                              order.items.map(item => `${item.name} x${item.quantity}`).join(', ') :
                              'ไม่มีข้อมูลรายการ'
                            }
                          </p>
                        </div>
                        
                        <div>
                          <p className="font-medium text-gray-800">ยอดรวม</p>
                          <p className="text-green-600 font-bold">฿{order.totalAmount}</p>
                          <p className="text-xs">{order.paymentMethod === 'transfer' ? 'โอนเงิน' : 'เงินสด'}</p>
                        </div>
                      </div>
                      
                      <div className="mt-3 flex items-center space-x-4 text-xs text-gray-500">
                        <span>สั่งเมื่อ: {formatTime(order.createdAt)}</span>
                        {order.estimatedDeliveryTime && (
                          <>
                            <span>•</span>
                            <span>ส่งภายใน: {formatTime(order.estimatedDeliveryTime)}</span>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowOrderDetail(true);
                        }}
                        className="flex items-center space-x-2 bg-blue-100 text-blue-700 hover:bg-blue-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span>ดูรายละเอียด</span>
                      </button>
                      
                      {order.paymentStatus === 'pending_verification' && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleOrderAction(order.id, 'verify_payment')}
                            className="bg-green-600 text-white hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            ยืนยัน & ทำอาหาร
                          </button>
                          <button
                            onClick={() => handleOrderAction(order.id, 'reject_payment')}
                            className="bg-red-600 text-white hover:bg-red-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            ปฏิเสธ
                          </button>
                        </div>
                      )}
                      
                      {/* ลบปุ่ม "เริ่มทำอาหาร" ออกเพราะไปขั้นตอน cooking ตรงๆ แล้ว */}

                      {order.status === 'cooking' && (
                        <button
                          onClick={() => handleOrderAction(order.id, 'ready')}
                          className="bg-green-600 text-white hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                          อาหารพร้อม
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Order Detail Modal */}
      {showOrderDetail && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setShowOrderDetail(false)}
          onAction={handleOrderAction}
        />
      )}
    </div>
  );
};

export default OrderManagement;