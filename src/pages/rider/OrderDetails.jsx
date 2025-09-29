import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import { dataStore, ORDER_STATUS } from "../../dataStore";
import { 
  ArrowLeft, 
  MapPin, 
  Phone, 
  Package, 
  DollarSign,
  Clock,
  User,
  CheckCircle,
  AlertTriangle,
  Navigation
} from "lucide-react";

const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = () => {
    setLoading(true);
    try {
      const orders = dataStore.getOrders();
      const foundOrder = orders.find(o => o.id === id);
      setOrder(foundOrder);
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setLoading(false);
    }
  };

  const completeDelivery = () => {
    if (!window.confirm('ยืนยันการส่งสำเร็จหรือไม่?')) return;
    
    setCompleting(true);
    try {
      // Update order to completed
      dataStore.updateOrder(id, {
        status: ORDER_STATUS.COMPLETED,
        completedAt: new Date().toISOString()
      });

      // Update rider status back to available
      const riders = dataStore.getRiders();
      const rider = riders.find(r => r.currentOrderId === id);
      if (rider) {
        dataStore.updateRider(rider.id, {
          status: 'available',
          currentOrderId: null
        });
      }

      alert('✅ ส่งสำเร็จแล้ว!');
      navigate('/rider/dashboard');
      
    } catch (error) {
      console.error('Error completing delivery:', error);
      alert('เกิดข้อผิดพลาดในการอัปเดตสถานะ');
    } finally {
      setCompleting(false);
    }
  };

  const callCustomer = () => {
    if (order?.customerPhone) {
      window.location.href = `tel:${order.customerPhone}`;
    }
  };

  const openMaps = () => {
    if (order?.customerAddress) {
      // Open Google Maps with address
      const encodedAddress = encodeURIComponent(order.customerAddress);
      window.open(`https://maps.google.com/?q=${encodedAddress}`, '_blank');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('th-TH', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">ไม่พบออเดอร์</h3>
          <p className="text-gray-600 mb-6">ออเดอร์ที่คุณต้องการดูไม่พบในระบบ</p>
          <button
            onClick={() => navigate('/rider/dashboard')}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
          >
            กลับไป Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isMyOrder = order.riderName?.includes(user?.name) || order.riderId;
  const canComplete = order.status === ORDER_STATUS.DELIVERING && isMyOrder;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/rider/dashboard')}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">รายละเอียดออเดอร์</h1>
              <p className="text-sm text-gray-600">{order.orderNumber}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Status */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">สถานะออเดอร์</h3>
                <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                  order.status === ORDER_STATUS.DELIVERING 
                    ? 'bg-blue-100 text-blue-800'
                    : order.status === ORDER_STATUS.COMPLETED
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {order.status === ORDER_STATUS.DELIVERING ? 'กำลังส่ง' : 
                   order.status === ORDER_STATUS.COMPLETED ? 'เสร็จสิ้น' : 
                   'รอดำเนินการ'}
                </span>
              </div>
              
              {!isMyOrder && order.status === ORDER_STATUS.DELIVERING && (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600" />
                    <p className="text-yellow-800">
                      ออเดอร์นี้กำลังถูกส่งโดยไรเดอร์คนอื่น ({order.riderName})
                    </p>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div>
                  <p><strong>เวลาสั่ง:</strong> {formatDate(order.createdAt)}</p>
                  <p><strong>ร้านอาหาร:</strong> {order.restaurantName}</p>
                </div>
                <div>
                  <p><strong>วิธีชำระ:</strong> {order.paymentMethod || 'เงินสด'}</p>
                  {order.completedAt && (
                    <p><strong>เวลาส่ง:</strong> {formatDate(order.completedAt)}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">ข้อมูลลูกค้า</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{order.customerName}</p>
                      <p className="text-sm text-gray-600">ลูกค้า</p>
                    </div>
                  </div>
                  <button
                    onClick={callCustomer}
                    className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>โทร</span>
                  </button>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <MapPin className="w-5 h-5 text-red-500 mt-1" />
                      <div>
                        <p className="font-medium text-gray-800 mb-1">ที่อยู่จัดส่ง</p>
                        <p className="text-gray-700">{order.customerAddress}</p>
                        <p className="text-sm text-gray-500 mt-1">Tel: {order.customerPhone}</p>
                      </div>
                    </div>
                    <button
                      onClick={openMaps}
                      className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>แผนที่</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">รายการอาหาร</h3>
              
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-sm text-gray-600">฿{item.price} x {item.quantity}</p>
                    </div>
                    <p className="font-bold text-gray-800">฿{item.total}</p>
                  </div>
                ))}
              </div>

              {/* Special Instructions */}
              {order.specialInstructions && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800">หมายเหตุพิเศษ:</p>
                      <p className="text-sm text-yellow-700">{order.specialInstructions}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span>ยอดรวม:</span>
                  <span>฿{order.subtotal}</span>
                </div>
                <div className="flex justify-between text-sm mb-2">
                  <span>ค่าส่ง:</span>
                  <span>฿{order.deliveryFee}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                  <span>รวมทั้งหมด:</span>
                  <span className="text-green-600">฿{order.totalAmount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Earnings */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h4 className="font-bold text-gray-800 mb-4">รายได้จากงานนี้</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">ค่าส่ง:</span>
                  <span className="font-medium">฿25</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">โบนัส (10%):</span>
                  <span className="font-medium">฿{Math.round(order.totalAmount * 0.1)}</span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between font-bold text-lg">
                    <span>รวม:</span>
                    <span className="text-green-600">฿{25 + Math.round(order.totalAmount * 0.1)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Distance & Time */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h4 className="font-bold text-gray-800 mb-4">ข้อมูลการเดินทาง</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">ระยะทางโดยประมาณ: 3.5 กม.</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">เวลาโดยประมาณ: 15-20 นาที</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            {canComplete && (
              <div className="bg-white rounded-2xl shadow-sm border p-6">
                <h4 className="font-bold text-gray-800 mb-4">ดำเนินการ</h4>
                <div className="space-y-3">
                  <button
                    onClick={() => navigate(`/rider/map/${order.id}`)}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>เปิดแผนที่</span>
                  </button>
                  
                  <button
                    onClick={completeDelivery}
                    disabled={completing}
                    className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {completing ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    <span>ยืนยันส่งแล้ว</span>
                  </button>
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-2xl p-6">
              <h4 className="font-bold text-purple-800 mb-3">เคล็ดลับ</h4>
              <ul className="space-y-2 text-sm text-purple-700">
                <li>• ตรวจสอบที่อยู่ก่อนออกเดินทาง</li>
                <li>• โทรหาลูกค้าหากหาที่อยู่ไม่เจอ</li>
                <li>• ตรวจสอบออเดอร์ให้ครบถ้วน</li>
                <li>• ขับขี่อย่างปลอดภัย</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;