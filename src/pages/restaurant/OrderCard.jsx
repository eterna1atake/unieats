// src/components/restaurant/OrderCard.jsx
import React, { useState } from 'react';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  Package, 
  Eye, 
  Phone, 
  MapPin,
  User,
  CreditCard,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { ORDER_STATUSES, STATUS_LABELS, STATUS_COLORS } from '../../constants/orderConstants';
import { OrderService } from '../../services/orderServices';

const OrderCard = ({ order, isProcessing, onStatusUpdate }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);

  // จัดการการยืนยันการชำระเงิน
  const handleVerifyPayment = async () => {
    try {
      await OrderService.verifyPayment(order.id);
      onStatusUpdate?.();
      alert('ยืนยันการชำระเงินและเริ่มทำอาหารเรียบร้อยแล้ว');
    } catch (error) {
      alert(error.message);
    }
  };

  // จัดการการรับออเดอร์
  const handleAcceptOrder = async () => {
    try {
      await OrderService.acceptOrder(order.id);
      onStatusUpdate?.();
      alert('รับออเดอร์เรียบร้อยแล้ว');
    } catch (error) {
      alert(error.message);
    }
  };

  // จัดการการอัปเดตสถานะ
  const handleUpdateStatus = async (newStatus) => {
    try {
      const result = await OrderService.updateOrderStatus(order.id, newStatus);
      onStatusUpdate?.();
      
      if (newStatus === ORDER_STATUSES.READY && result.data?.riderId) {
        alert(`อาหารพร้อมแล้ว! ส่งให้ไรเดอร์ ${result.data.riderName} เรียบร้อยแล้ว`);
      } else {
        alert(`อัปเดตสถานะเป็น "${STATUS_LABELS[newStatus]}" เรียบร้อยแล้ว`);
      }
    } catch (error) {
      alert(error.message);
    }
  };

  // จัดการการยกเลิกออเดอร์
  const handleCancelOrder = async () => {
    if (!cancellationReason.trim()) {
      alert('กรุณาระบุเหตุผลในการยกเลิก');
      return;
    }

    try {
      await OrderService.cancelOrder(order.id, cancellationReason);
      onStatusUpdate?.();
      setShowCancelModal(false);
      setCancellationReason('');
      alert('ยกเลิกออเดอร์เรียบร้อยแล้ว');
    } catch (error) {
      alert(error.message);
    }
  };

  // สร้างปุ่มแอคชัน
  const getActionButtons = () => {
    const buttons = [];

    if (order.status === ORDER_STATUSES.PENDING) {
      buttons.push(
        <button
          key="verify"
          onClick={handleVerifyPayment}
          disabled={isProcessing}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {isProcessing ? 'กำลังประมวลผล...' : 'ยืนยันการชำระ → เริ่มทำ'}
        </button>
      );
    }

    if (order.status === ORDER_STATUSES.PAYMENT_VERIFIED) {
      buttons.push(
        <button
          key="accept"
          onClick={handleAcceptOrder}
          disabled={isProcessing}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {isProcessing ? 'กำลังประมวลผล...' : 'รับออเดอร์'}
        </button>
      );
    }

    if (order.status === ORDER_STATUSES.ACCEPTED) {
      buttons.push(
        <button
          key="cooking"
          onClick={() => handleUpdateStatus(ORDER_STATUSES.COOKING)}
          disabled={isProcessing}
          className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {isProcessing ? 'กำลังประมวลผล...' : 'เริ่มทำอาหาร'}
        </button>
      );
    }

    if (order.status === ORDER_STATUSES.COOKING) {
      buttons.push(
        <button
          key="ready"
          onClick={() => handleUpdateStatus(ORDER_STATUSES.READY)}
          disabled={isProcessing}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {isProcessing ? 'กำลังส่งไปไรเดอร์...' : 'ทำเสร็จแล้ว → ส่งไรเดอร์'}
        </button>
      );
    }

    // ปุ่มยกเลิก (สำหรับออเดอร์ที่ยังไม่ส่ง)
    if ([ORDER_STATUSES.PENDING, ORDER_STATUSES.PAYMENT_VERIFIED, ORDER_STATUSES.ACCEPTED].includes(order.status)) {
      buttons.push(
        <button
          key="cancel"
          onClick={() => setShowCancelModal(true)}
          disabled={isProcessing}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          ยกเลิก
        </button>
      );
    }

    return buttons;
  };

  return (
    <>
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
            {order.riderId && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                ไรเดอร์: {order.riderName}
              </span>
            )}
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-green-600">฿{order.totalAmount}</p>
            <p className="text-sm text-gray-500">
              {OrderService.formatTimestamp(order.createdAt)}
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

        {/* Payment Info */}
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex items-center space-x-2">
            <CreditCard className="w-4 h-4 text-gray-500" />
            <span className="text-sm">
              {order.paymentMethod === 'transfer' ? 'โอนเงิน' : 'เงินสด'}
            </span>
          </div>
          {order.estimatedDeliveryTime && (
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-sm">
                ส่งภายใน: {OrderService.formatTimestamp(order.estimatedDeliveryTime)}
              </span>
            </div>
          )}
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
          
          {/* Quick Preview */}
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
                    {item.spicyLevel && (
                      <p className="text-sm text-gray-600">🌶️ {item.spicyLevel}</p>
                    )}
                    {item.extras?.length > 0 && (
                      <p className="text-sm text-gray-600">
                        + {item.extras.map(e => e.label).join(', ')}
                      </p>
                    )}
                    {item.specialNote && (
                      <p className="text-sm text-gray-600">
                        หมายเหตุ: {item.specialNote}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-medium">x{item.quantity}</p>
                    <p className="text-green-600 font-bold">฿{item.total}</p>
                  </div>
                </div>
              ))}
              
              {/* Delivery Address */}
              <div className="border-t pt-3 mt-3">
                <div className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">ที่อยู่จัดส่ง:</p>
                    <p className="text-sm text-gray-600">{order.customerAddress}</p>
                  </div>
                </div>
              </div>

              {/* Special Instructions */}
              {order.specialInstructions && (
                <div className="border-t pt-3">
                  <p className="text-sm font-medium text-gray-700">หมายเหตุพิเศษ:</p>
                  <p className="text-sm text-gray-600">{order.specialInstructions}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          {getActionButtons()}
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">ยกเลิกออเดอร์</h3>
            <p className="text-gray-600 mb-4">
              กรุณาระบุเหตุผลในการยกเลิกออเดอร์ {order.orderNumber}
            </p>
            <textarea
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              placeholder="เช่น วัตถุดิบหมด, ปิดร้านกะทันหัน, เวลาไม่เพียงพอ..."
              className="w-full p-3 border rounded-lg resize-none"
              rows="4"
            />
            <div className="flex space-x-3 mt-4">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleCancelOrder}
                disabled={!cancellationReason.trim()}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                ยืนยันการยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OrderCard;