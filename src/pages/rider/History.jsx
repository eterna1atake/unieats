import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import { dataStore, ORDER_STATUS } from "../../dataStore";
import { 
  Package, 
  Calendar, 
  DollarSign,
  MapPin,
  Clock,
  Star,
  Eye,
  Filter,
  RefreshCw,
  TrendingUp,
  Award
} from "lucide-react";

const History = () => {
  const [deliveredOrders, setDeliveredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, today, week, month
  const [stats, setStats] = useState({
    totalDeliveries: 0,
    totalEarnings: 0,
    avgRating: 0,
    totalDistance: 0
  });
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      loadDeliveryHistory();
    }
  }, [user, filter]);

  const loadDeliveryHistory = () => {
    setLoading(true);
    try {
      // Get all completed orders for this rider
      const allOrders = dataStore.getOrders();
      
      // Find rider info
      const riders = dataStore.getRiders();
      const currentRider = riders.find(r => r.name.includes(user.name)) || riders[0];
      
      // Filter completed orders by this rider
      let riderOrders = allOrders.filter(order => 
        order.status === ORDER_STATUS.COMPLETED && 
        (order.riderId === currentRider?.id || 
         order.riderName?.includes(user.name))
      );

      // Apply date filter
      const now = new Date();
      switch (filter) {
        case 'today':
          riderOrders = riderOrders.filter(order => {
            const orderDate = new Date(order.completedAt || order.createdAt);
            return orderDate.toDateString() === now.toDateString();
          });
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          riderOrders = riderOrders.filter(order => {
            const orderDate = new Date(order.completedAt || order.createdAt);
            return orderDate >= weekAgo;
          });
          break;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          riderOrders = riderOrders.filter(order => {
            const orderDate = new Date(order.completedAt || order.createdAt);
            return orderDate >= monthAgo;
          });
          break;
      }

      // Sort by completion date (newest first)
      riderOrders.sort((a, b) => 
        new Date(b.completedAt || b.createdAt) - new Date(a.completedAt || a.createdAt)
      );

      setDeliveredOrders(riderOrders);

      // Calculate statistics
      const totalEarnings = riderOrders.reduce((sum, order) => {
        // Base delivery fee + commission
        return sum + 25 + (order.totalAmount * 0.1);
      }, 0);

      const totalDistance = riderOrders.length * 3.5; // Assume 3.5km average per delivery

      setStats({
        totalDeliveries: riderOrders.length,
        totalEarnings: totalEarnings,
        avgRating: 4.8, // Mock rating
        totalDistance: totalDistance
      });

    } catch (error) {
      console.error('Error loading delivery history:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateEarnings = (order) => {
    // Base delivery fee + 10% commission
    return 25 + (order.totalAmount * 0.1);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">ประวัติการส่ง</h1>
            <p className="text-gray-600 mt-1">ดูประสิทธิภาพและรายได้จากการส่งของคุณ</p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
            >
              <option value="all">ทั้งหมด</option>
              <option value="today">วันนี้</option>
              <option value="week">7 วันที่แล้ว</option>
              <option value="month">30 วันที่แล้ว</option>
            </select>
            <button
              onClick={loadDeliveryHistory}
              className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>รีเฟรช</span>
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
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
            title="คะแนนเฉลี่ย"
            value={stats.avgRating.toFixed(1)}
            icon={Star}
            color="bg-yellow-500"
            subtitle="จาก 5.0"
          />
          <StatCard
            title="ระยะทางรวม"
            value={`${stats.totalDistance.toFixed(1)}`}
            icon={MapPin}
            color="bg-purple-500"
            subtitle="กิโลเมตร"
          />
        </div>

        {/* Delivery History */}
        <div className="bg-white rounded-2xl shadow-sm border">
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">รายการส่งที่เสร็จสิ้น</h3>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Filter className="w-4 h-4" />
                <span>{deliveredOrders.length} รายการ</span>
              </div>
            </div>
          </div>

          <div className="p-6">
            {deliveredOrders.length === 0 ? (
              <div className="text-center py-16">
                <Package className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                <h4 className="text-2xl font-bold text-gray-800 mb-3">ยังไม่มีประวัติการส่ง</h4>
                <p className="text-gray-600 mb-8">
                  {filter === 'today' && 'วันนี้คุณยังไม่ได้ส่งออเดอร์'}
                  {filter === 'week' && '7 วันที่แล้วคุณยังไม่ได้ส่งออเดอร์'}
                  {filter === 'month' && '30 วันที่แล้วคุณยังไม่ได้ส่งออเดอร์'}
                  {filter === 'all' && 'เมื่อคุณส่งออเดอร์เสร็จแล้ว จะแสดงที่นี่'}
                </p>
                <button
                  onClick={() => navigate('/rider/dashboard')}
                  className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  ไปรับงานใหม่
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {deliveredOrders.map((order, index) => (
                  <div
                    key={order.id}
                    className="border rounded-2xl p-6 hover:shadow-md transition-all duration-200 bg-gradient-to-r from-white to-gray-50"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <Package className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg text-gray-800">
                            {order.orderNumber}
                          </h4>
                          <p className="text-sm text-gray-600">
                            ลูกค้า: {order.customerName}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-2xl font-bold text-green-600">
                          ฿{Math.round(calculateEarnings(order))}
                        </p>
                        <p className="text-sm text-gray-500">รายได้</p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-600">ที่อยู่ส่ง</p>
                          <p className="text-sm font-medium text-gray-800 truncate">
                            {order.customerAddress}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-600">เวลาส่งเสร็จ</p>
                          <p className="text-sm font-medium text-gray-800">
                            {formatDate(order.completedAt || order.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <DollarSign className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-600">มูลค่าออเดอร์</p>
                          <p className="text-sm font-medium text-gray-800">
                            ฿{order.totalAmount}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Order Items Preview */}
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <p className="text-sm text-gray-600 mb-2">รายการอาหาร:</p>
                      <div className="flex flex-wrap gap-2">
                        {order.items.slice(0, 3).map((item, itemIndex) => (
                          <span
                            key={itemIndex}
                            className="bg-white px-3 py-1 rounded-full text-sm text-gray-700"
                          >
                            {item.name} x{item.quantity}
                          </span>
                        ))}
                        {order.items.length > 3 && (
                          <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm">
                            +{order.items.length - 3} อีก
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Earnings Breakdown */}
                    <div className="bg-green-50 rounded-lg p-4">
                      <p className="text-sm font-medium text-green-800 mb-2">รายละเอียดรายได้</p>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex justify-between">
                          <span className="text-green-700">ค่าส่ง:</span>
                          <span className="font-medium">฿25</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-green-700">โบนัส (10%):</span>
                          <span className="font-medium">฿{Math.round(order.totalAmount * 0.1)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Load More Button */}
                {deliveredOrders.length >= 10 && (
                  <div className="text-center mt-8">
                    <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-lg transition-colors">
                      โหลดเพิ่มเติม
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Performance Insights */}
        {deliveredOrders.length > 0 && (
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-2xl p-6 mt-8">
            <div className="flex items-center space-x-3 mb-4">
              <TrendingUp className="w-6 h-6 text-purple-600" />
              <h4 className="font-bold text-purple-800">สถิติผลการทำงาน</h4>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <p className="text-3xl font-bold text-purple-600">
                  ฿{Math.round(stats.totalEarnings / Math.max(stats.totalDeliveries, 1))}
                </p>
                <p className="text-sm text-purple-700">รายได้เฉลี่ยต่อออเดอร์</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-blue-600">
                  {stats.totalDeliveries > 0 ? Math.round(stats.totalDistance / stats.totalDeliveries * 10) / 10 : 0} กม.
                </p>
                <p className="text-sm text-blue-700">ระยะทางเฉลี่ยต่อออเดอร์</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-green-600">
                  {stats.totalDeliveries > 0 ? Math.round(stats.totalEarnings / stats.totalDistance * 10) / 10 : 0}
                </p>
                <p className="text-sm text-green-700">รายได้ต่อกิโลเมตร</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;