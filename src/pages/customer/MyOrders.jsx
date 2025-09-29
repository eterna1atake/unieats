import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import { dataStore, statusLabels, statusColors } from "../../dataStore";
import { 
  Package, 
  Clock, 
  Store, 
  Eye,
  RefreshCw
} from "lucide-react";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = () => {
    setLoading(true);
    const customerOrders = dataStore.getOrdersByCustomer(user.id)
      .filter(order => order.status !== 'completed' && order.status !== 'cancelled')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setOrders(customerOrders);
    setLoading(false);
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'accepted':
        return <Package className="w-4 h-4" />;
      case 'cooking':
        return <Package className="w-4 h-4" />;
      case 'ready':
        return <Package className="w-4 h-4" />;
      case 'delivering':
        return <Package className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">ออเดอร์ของฉัน</h1>
            <p className="text-gray-600 mt-1">ติดตามสถานะออเดอร์ปัจจุบัน</p>
          </div>
          <button
            onClick={loadOrders}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>อัพเดท</span>
          </button>
        </div>

        {/* Orders List */}
        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">ไม่มีออเดอร์ปัจจุบัน</h3>
            <p className="text-gray-600 mb-6">คุณยังไม่มีออเดอร์ที่กำลังดำเนินการ</p>
            <button
              onClick={() => navigate('/customer/restaurants')}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              สั่งอาหารใหม่
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow">
                {/* Order Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <Store className="w-5 h-5 text-green-600" />
                      <h3 className="font-bold text-lg">{order.restaurantName}</h3>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[order.status]}`}>
                      {getStatusIcon(order.status)}
                      <span className="ml-1">{statusLabels[order.status]}</span>
                    </span>
                  </div>
                  <button
                    onClick={() => navigate(`/customer/tracking/${order.id}`)}
                    className="flex items-center space-x-2 text-green-600 hover:text-green-700 font-medium"
                  >
                    <Eye className="w-4 h-4" />
                    <span>ดูรายละเอียด</span>
                  </button>
                </div>

                {/* Order Info */}
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">หมายเลขออเดอร์</p>
                    <p className="font-mono font-bold">{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">เวลาที่สั่ง</p>
                    <p className="font-medium">{formatDate(order.createdAt)}</p>
                  </div>
                </div>

                {/* Order Items */}
                <div className="border-t pt-4 mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">รายการอาหาร:</p>
                  <div className="space-y-1">
                    {order.items.slice(0, 3).map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>{item.name} x{item.quantity}</span>
                        <span>฿{item.total}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <p className="text-sm text-green-600">และอีก {order.items.length - 3} รายการ</p>
                    )}
                  </div>
                </div>

                {/* Order Total */}
                <div className="flex justify-between items-center pt-4 border-t">
                  <div>
                    {order.estimatedDeliveryTime && (
                      <p className="text-sm text-gray-600">
                        <Clock className="w-4 h-4 inline mr-1" />
                        ส่งโดยประมาณ: {new Date(order.estimatedDeliveryTime).toLocaleTimeString('th-TH', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">ยอดรวม</p>
                    <p className="font-bold text-lg text-green-600">฿{order.totalAmount}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => navigate('/customer/restaurants')}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            สั่งอาหารเพิ่ม
          </button>
        </div>
      </div>
    </div>
  );
};

export default MyOrders;