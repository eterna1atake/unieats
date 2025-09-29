// src/pages/customer/OrderTracking.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import { dataStore, statusLabels } from "../../dataStore";
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle, 
  Truck, 
  MapPin, 
  Phone, 
  Store, 
  Package,
  ChefHat,
  Timer,
  User,
  AlertCircle
} from "lucide-react";

// ใช้ค่าคงที่แทนการ import
const ORDER_STATUS = {
  PENDING: 'pending',
  PAYMENT_VERIFIED: 'payment_verified',
  ACCEPTED: 'accepted',
  COOKING: 'cooking',
  READY: 'ready',
  DELIVERING: 'delivering',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user && id) {
      loadOrder();
    }
  }, [user, id]);

  const loadOrder = () => {
    const orders = dataStore.getOrders();
    const foundOrder = orders.find(o => o.id === id);
    
    if (foundOrder) {
      // ตรวจสอบว่าออเดอร์นี้เป็นของลูกค้าคนนี้หรือไม่
      if (foundOrder.customerId !== user?.id) {
        setError("คุณไม่มีสิทธิ์เข้าดูออเดอร์นี้");
      } else {
        setOrder(foundOrder);
      }
    } else {
      setError("ไม่พบออเดอร์ในระบบ");
    }
    setLoading(false);
  };

  // ฟังก์ชันช่วยเหลือ
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleString('th-TH', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimeRemaining = () => {
    if (!order?.estimatedDeliveryTime) return null;
    
    const now = new Date();
    const estimated = new Date(order.estimatedDeliveryTime);
    
    const diff = estimated.getTime() - now.getTime();
    if (diff <= 0) return "เลยเวลาที่กำหนดแล้ว";
    
    const minutes = Math.ceil(diff / 60000);
    if (minutes < 60) {
      return `อีกประมาณ ${minutes} นาที`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `อีกประมาณ ${hours} ชั่วโมง ${remainingMinutes} นาที`;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลดข้อมูลออเดอร์...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            {error || "ไม่พบออเดอร์"}
          </h3>
          <p className="text-gray-600 mb-6">
            {error || "ออเดอร์ที่คุณต้องการดูไม่พบในระบบ"}
          </p>
          <button
            onClick={() => navigate('/customer/orders')}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            กลับไปดูออเดอร์
          </button>
        </div>
      </div>
    );
  }

  // กำหนดขั้นตอนของออเดอร์
  const statusSteps = [
    { 
      key: ORDER_STATUS.PENDING, 
      label: 'รอยืนยัน', 
      icon: Clock, 
      description: 'รอร้านยืนยันการชำระเงิน' 
    },
    { 
      key: ORDER_STATUS.ACCEPTED, 
      label: 'รับออเดอร์แล้ว', 
      icon: Store, 
      description: 'ร้านรับออเดอร์แล้ว' 
    },
    { 
      key: ORDER_STATUS.COOKING, 
      label: 'กำลังทำอาหาร', 
      icon: ChefHat, 
      description: 'ร้านกำลังเตรียมอาหาร' 
    },
    { 
      key: ORDER_STATUS.READY, 
      label: 'พร้อมส่ง', 
      icon: Package, 
      description: 'อาหารพร้อม รอไรเดอร์รับ' 
    },
    { 
      key: ORDER_STATUS.DELIVERING, 
      label: 'กำลังส่ง', 
      icon: Truck, 
      description: 'ไรเดอร์กำลังนำส่งอาหาร' 
    },
    { 
      key: ORDER_STATUS.COMPLETED, 
      label: 'เสร็จสิ้น', 
      icon: CheckCircle, 
      description: 'ส่งสำเร็จแล้ว' 
    }
  ];

  // หาขั้นตอนปัจจุบัน
  const getCurrentStepIndex = () => {
    const index = statusSteps.findIndex(step => step.key === order.status);
    return index >= 0 ? index : 0;
  };

  const currentStepIndex = getCurrentStepIndex();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/customer/orders')}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold">ติดตามออเดอร์</h1>
              <p className="text-sm text-gray-600">{order.orderNumber}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Status Alert */}
        <div className={`mb-6 p-4 rounded-xl border ${
          order.status === ORDER_STATUS.CANCELLED
            ? 'bg-red-50 border-red-200'
            : order.status === ORDER_STATUS.COMPLETED
            ? 'bg-green-50 border-green-200'
            : 'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${
              order.status === ORDER_STATUS.CANCELLED
                ? 'bg-red-500'
                : order.status === ORDER_STATUS.COMPLETED
                ? 'bg-green-500'
                : 'bg-blue-500 animate-pulse'
            }`} />
            <div>
              <p className={`font-medium ${
                order.status === ORDER_STATUS.CANCELLED
                  ? 'text-red-800'
                  : order.status === ORDER_STATUS.COMPLETED
                  ? 'text-green-800'
                  : 'text-blue-800'
              }`}>
                สถานะปัจจุบัน: {statusLabels[order.status] || order.status}
              </p>
              {order.estimatedDeliveryTime && order.status !== ORDER_STATUS.COMPLETED && order.status !== ORDER_STATUS.CANCELLED && (
                <p className="text-sm text-gray-600">
                  {getTimeRemaining()}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Progress */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border p-6 mb-6">
              <h3 className="font-bold text-lg mb-6">ความคืบหน้าออเดอร์</h3>
              
              <div className="relative">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon;
                  const isCompleted = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  const isCancelled = order.status === ORDER_STATUS.CANCELLED;
                  
                  return (
                    <div key={step.key} className="relative pb-8 last:pb-0">
                      <div className="flex items-start space-x-4">
                        {/* Icon */}
                        <div className={`
                          w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 relative z-10
                          ${isCancelled && index > currentStepIndex
                            ? 'bg-gray-100 text-gray-400'
                            : isCompleted 
                            ? isCurrent 
                              ? 'bg-green-600 text-white' 
                              : 'bg-green-100 text-green-600'
                            : 'bg-gray-100 text-gray-400'
                          }
                        `}>
                          <Icon className="w-5 h-5" />
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <h4 className={`font-medium ${
                            isCancelled && index > currentStepIndex
                              ? 'text-gray-400'
                              : isCompleted ? 'text-gray-800' : 'text-gray-400'
                          }`}>
                            {step.label}
                          </h4>
                          <p className={`text-sm ${
                            isCancelled && index > currentStepIndex
                              ? 'text-gray-400'
                              : isCompleted ? 'text-gray-600' : 'text-gray-400'
                          }`}>
                            {step.description}
                          </p>
                          
                          {/* Current Step Indicator */}
                          {isCurrent && !isCancelled && (
                            <div className="flex items-center space-x-1 mt-2 text-green-600">
                              <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                              <span className="text-sm font-medium">ขั้นตอนปัจจุบัน</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Connector Line */}
                      {index < statusSteps.length - 1 && (
                        <div className={`
                          absolute left-5 top-10 w-0.5 h-8 
                          ${isCancelled && index >= currentStepIndex
                            ? 'bg-gray-200'
                            : index < currentStepIndex ? 'bg-green-600' : 'bg-gray-200'
                          }
                        `} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Rider Info */}
            {order.riderId && order.status === ORDER_STATUS.DELIVERING && (
              <div className="bg-white rounded-2xl shadow-sm border p-6 mb-6">
                <h3 className="font-bold text-lg mb-4">ข้อมูลไรเดอร์</h3>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{order.riderName || 'ไรเดอร์'}</p>
                    {order.riderPhone && (
                      <a 
                        href={`tel:${order.riderPhone}`}
                        className="text-blue-600 hover:text-blue-700 text-sm flex items-center space-x-1"
                      >
                        <Phone className="w-4 h-4" />
                        <span>{order.riderPhone}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1 space-y-6">
            {/* Order Info */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="font-bold text-lg mb-4">รายละเอียดออเดอร์</h3>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Store className="w-4 h-4 text-green-600" />
                  <span className="font-medium">{order.restaurantName}</span>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">หมายเลขออเดอร์</p>
                  <p className="font-mono font-bold">{order.orderNumber}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600">เวลาที่สั่ง</p>
                  <p className="font-medium">{formatTimestamp(order.createdAt)}</p>
                </div>
                
                {order.estimatedDeliveryTime && order.status !== ORDER_STATUS.COMPLETED && order.status !== ORDER_STATUS.CANCELLED && (
                  <div>
                    <p className="text-sm text-gray-600">เวลาส่งโดยประมาณ</p>
                    <div className="flex items-center space-x-2">
                      <Timer className="w-4 h-4 text-orange-500" />
                      <p className="font-medium text-orange-600">
                        {formatTimestamp(order.estimatedDeliveryTime)}
                      </p>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {getTimeRemaining()}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-sm text-gray-600">วิธีการชำระเงิน</p>
                  <p className="font-medium">
                    {order.paymentMethod === 'transfer' ? 'โอนเงิน' : 'เงินสด'}
                  </p>
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="font-bold text-lg mb-4">ที่อยู่จัดส่ง</h3>
              <div className="space-y-2">
                <p className="font-medium">{order.customerName}</p>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{order.customerPhone}</span>
                </div>
                <div className="flex items-start space-x-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{order.customerAddress}</span>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="font-bold text-lg mb-4">รายการอาหาร</h3>
              <div className="space-y-3">
                {order.items?.map((item, index) => (
                  <div key={index} className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-600">฿{item.price} x {item.quantity}</p>
                    </div>
                    <p className="font-bold">฿{item.total}</p>
                  </div>
                ))}
                
                <div className="border-t pt-3 mt-4">
                  <div className="flex justify-between text-sm">
                    <span>ยอดรวม</span>
                    <span>฿{order.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>ค่าส่ง</span>
                    <span>฿{order.deliveryFee || 25}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2">
                    <span>รวมทั้งหมด</span>
                    <span className="text-green-600">฿{order.totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Special Instructions */}
            {order.specialInstructions && (
              <div className="bg-white rounded-2xl shadow-sm border p-6">
                <h3 className="font-bold text-lg mb-4">หมายเหตุพิเศษ</h3>
                <p className="text-gray-700">{order.specialInstructions}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;