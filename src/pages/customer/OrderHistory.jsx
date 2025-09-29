import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import { useCart } from "../../context/CartContext";
import { dataStore, statusLabels, ORDER_STATUS } from "../../dataStore";
import { 
  Package, 
  Star, 
  Calendar, 
  RefreshCw,
  Eye,
  ShoppingCart,
  Filter,
  X,
  Check,
  User,
  Store
} from "lucide-react";

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [ratingStep, setRatingStep] = useState(1); // 1 = rider, 2 = restaurant
  const [riderRating, setRiderRating] = useState(0);
  const [restaurantRating, setRestaurantRating] = useState(0);
  const [riderComment, setRiderComment] = useState('');
  const [restaurantComment, setRestaurantComment] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    favoriteRestaurant: null,
    averageOrderValue: 0
  });

  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, clearCart } = useCart();
  const riderTextareaRef = useRef(null);
  const restaurantTextareaRef = useRef(null);

  useEffect(() => {
    if (user) {
      loadOrderHistory();
    }
  }, [user]);

  useEffect(() => {
    filterOrders();
  }, [orders, filter, dateFilter]);

  // Fix textarea focus issue
  useEffect(() => {
    if (showRatingModal && ratingStep === 1 && riderTextareaRef.current) {
      setTimeout(() => {
        riderTextareaRef.current.focus();
      }, 100);
    }
  }, [showRatingModal, ratingStep]);

  useEffect(() => {
    if (showRatingModal && ratingStep === 2 && restaurantTextareaRef.current) {
      setTimeout(() => {
        restaurantTextareaRef.current.focus();
      }, 100);
    }
  }, [showRatingModal, ratingStep]);

  const loadOrderHistory = () => {
    setLoading(true);
    try {
      const customerOrders = dataStore.getOrdersByCustomer(user.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      setOrders(customerOrders);
      calculateStats(customerOrders);
    } catch (error) {
      console.error('Error loading order history:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (orderList) => {
    const completedOrders = orderList.filter(order => order.status === ORDER_STATUS.COMPLETED);
    const totalSpent = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    
    // Find favorite restaurant
    const restaurantCounts = {};
    completedOrders.forEach(order => {
      restaurantCounts[order.restaurantName] = (restaurantCounts[order.restaurantName] || 0) + 1;
    });
    
    const favoriteRestaurant = Object.keys(restaurantCounts).reduce((a, b) => 
      restaurantCounts[a] > restaurantCounts[b] ? a : b, null
    );

    setStats({
      totalOrders: orderList.length,
      totalSpent,
      favoriteRestaurant,
      averageOrderValue: completedOrders.length > 0 ? totalSpent / completedOrders.length : 0
    });
  };

  const filterOrders = () => {
    let filtered = [...orders];
    
    // Filter by status
    if (filter === 'completed') {
      filtered = filtered.filter(order => order.status === ORDER_STATUS.COMPLETED);
    } else if (filter === 'cancelled') {
      filtered = filtered.filter(order => order.status === ORDER_STATUS.CANCELLED);
    }
    
    // Filter by date
    const now = new Date();
    if (dateFilter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(order => new Date(order.createdAt) >= weekAgo);
    } else if (dateFilter === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(order => new Date(order.createdAt) >= monthAgo);
    }
    
    setFilteredOrders(filtered);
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

  const getStatusColor = (status) => {
    const colors = {
      [ORDER_STATUS.COMPLETED]: 'bg-green-100 text-green-800',
      [ORDER_STATUS.CANCELLED]: 'bg-red-100 text-red-800',
      [ORDER_STATUS.DELIVERING]: 'bg-blue-100 text-blue-800',
      [ORDER_STATUS.PENDING]: 'bg-yellow-100 text-yellow-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const reorderItems = (order) => {
    try {
      // Clear existing cart
      clearCart();
      
      // Add order items to cart one by one
      order.items.forEach(item => {
        const cartItem = {
          id: item.id || `item-${Date.now()}-${Math.random()}`,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          totalPrice: item.total || (item.price * item.quantity),
          restaurantId: order.restaurantId,
          restaurantName: order.restaurantName,
          image: item.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop',
          spicyLevel: item.spicyLevel || 'ธรรมดา',
          extras: item.extras || [],
          specialNote: item.specialNote || ''
        };
        
        addToCart(cartItem);
      });
      
      alert(`เพิ่ม ${order.items.length} รายการลงตะกร้าแล้ว`);
      navigate('/customer/cart');
    } catch (error) {
      console.error('Error reordering items:', error);
      alert('เกิดข้อผิดพลาดในการสั่งซ้ำ กรุณาลองใหม่');
    }
  };

  const openRatingModal = (order) => {
    setSelectedOrder(order);
    setRatingStep(1);
    setRiderRating(0);
    setRestaurantRating(0);
    setRiderComment('');
    setRestaurantComment('');
    setShowRatingModal(true);
  };

  const submitRating = async () => {
    if (!selectedOrder) return;
    
    setSubmittingRating(true);
    
    try {
      // Create rating data
      const ratingData = {
        orderId: selectedOrder.id,
        customerId: user.id,
        customerName: user.name,
        riderRating: riderRating,
        riderComment: riderComment,
        restaurantRating: restaurantRating,
        restaurantComment: restaurantComment,
        createdAt: new Date().toISOString()
      };

      // Save rating to dataStore
      const existingRatings = JSON.parse(localStorage.getItem('ratings') || '[]');
      existingRatings.push(ratingData);
      localStorage.setItem('ratings', JSON.stringify(existingRatings));

      // Update order with rating status
      dataStore.updateOrder(selectedOrder.id, {
        ...selectedOrder,
        hasRating: true,
        ratingData: ratingData
      });

      // Update rider rating
      if (selectedOrder.riderId || selectedOrder.riderName) {
        const riders = dataStore.getRiders();
        let riderIndex = riders.findIndex(r => r.id === selectedOrder.riderId);
        
        // If not found by ID, try to find by name
        if (riderIndex === -1 && selectedOrder.riderName) {
          riderIndex = riders.findIndex(r => r.name.includes(selectedOrder.riderName) || selectedOrder.riderName.includes(r.name));
        }
        
        if (riderIndex !== -1) {
          const rider = riders[riderIndex];
          const existingRatings = rider.ratings || [];
          existingRatings.push({
            orderId: selectedOrder.id,
            rating: riderRating,
            comment: riderComment,
            customerName: user.name,
            createdAt: new Date().toISOString()
          });
          
          // Calculate new average rating
          const avgRating = existingRatings.reduce((sum, r) => sum + r.rating, 0) / existingRatings.length;
          
          riders[riderIndex] = {
            ...rider,
            ratings: existingRatings,
            averageRating: parseFloat(avgRating.toFixed(1)),
            rating: parseFloat(avgRating.toFixed(1))
          };
          
          localStorage.setItem('riders', JSON.stringify(riders));
        }
      }

      // Update restaurant rating
      const restaurants = dataStore.getRestaurants();
      const restaurantIndex = restaurants.findIndex(r => r.id === selectedOrder.restaurantId);
      if (restaurantIndex !== -1) {
        const restaurant = restaurants[restaurantIndex];
        const existingRatings = restaurant.ratings || [];
        existingRatings.push({
          orderId: selectedOrder.id,
          rating: restaurantRating,
          comment: restaurantComment,
          customerName: user.name,
          createdAt: new Date().toISOString()
        });
        
        // Calculate new average rating
        const avgRating = existingRatings.reduce((sum, r) => sum + r.rating, 0) / existingRatings.length;
        
        restaurants[restaurantIndex] = {
          ...restaurant,
          ratings: existingRatings,
          rating: parseFloat(avgRating.toFixed(1)) // Update main rating field
        };
        
        localStorage.setItem('restaurants', JSON.stringify(restaurants));
      }

      alert('ขอบคุณสำหรับการให้คะแนน!');
      setShowRatingModal(false);
      loadOrderHistory(); // Refresh orders
      
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('เกิดข้อผิดพลาดในการส่งคะแนน กรุณาลองใหม่');
    } finally {
      setSubmittingRating(false);
    }
  };

  const nextRatingStep = () => {
    if (ratingStep === 1 && riderRating > 0) {
      setRatingStep(2);
    }
  };

  const StarRating = ({ rating, setRating, size = 'w-8 h-8' }) => {
    return (
      <div className="flex space-x-1 justify-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            className={`${size} transition-colors ${
              star <= rating ? 'text-yellow-400' : 'text-gray-300'
            } hover:text-yellow-400`}
          >
            <Star className="w-full h-full fill-current" />
          </button>
        ))}
      </div>
    );
  };

  const RatingModal = () => {
    if (!showRatingModal || !selectedOrder) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between rounded-t-2xl">
            <h2 className="text-xl font-bold text-gray-800">
              {ratingStep === 1 ? 'ให้คะแนนไรเดอร์' : 'ให้คะแนนร้านอาหาร'}
            </h2>
            <button
              onClick={() => setShowRatingModal(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {ratingStep === 1 ? (
              // Rider Rating
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  {selectedOrder.riderName || 'ไรเดอร์'}
                </h3>
                <p className="text-gray-600 mb-6">ให้คะแนนการบริการของไรเดอร์</p>
                
                <div className="mb-6">
                  <StarRating rating={riderRating} setRating={setRiderRating} />
                </div>

                <div className="mb-6">
                  <textarea
                    value={riderComment}
                    onChange={(e) => setRiderComment(e.target.value)}
                    placeholder="ความคิดเห็นเกี่ยวกับการบริการของไรเดอร์"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm"
                    rows="3"
                    style={{
                      fontFamily: 'inherit',
                      lineHeight: '1.5',
                      verticalAlign: 'top'
                    }}
                  />
                </div>

                <button
                  onClick={nextRatingStep}
                  disabled={riderRating === 0}
                  className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                >
                  ต่อไป: ให้คะแนนร้านอาหาร
                </button>
              </div>
            ) : (
              // Restaurant Rating
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Store className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  {selectedOrder.restaurantName}
                </h3>
                <p className="text-gray-600 mb-6">ให้คะแนนคุณภาพอาหารและร้าน</p>
                
                <div className="mb-6">
                  <StarRating rating={restaurantRating} setRating={setRestaurantRating} />
                </div>

                <div className="mb-6">
                  <textarea
                    value={restaurantComment}
                    onChange={(e) => setRestaurantComment(e.target.value)}
                    placeholder="ความคิดเห็นเกี่ยวกับอาหารและร้าน"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none text-sm"
                    rows="3"
                    style={{
                      fontFamily: 'inherit',
                      lineHeight: '1.5',
                      verticalAlign: 'top'
                    }}
                  />
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={() => setRatingStep(1)}
                    className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    ย้อนกลับ
                  </button>
                  <button
                    onClick={submitRating}
                    disabled={restaurantRating === 0 || submittingRating}
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {submittingRating ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Check className="w-5 h-5" />
                    )}
                    <span>ส่งคะแนน</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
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
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">ประวัติการสั่งซื้อ</h1>
            <p className="text-gray-600 mt-1">ดูออเดอร์ย้อนหลังทั้งหมดของคุณ</p>
          </div>
          <button
            onClick={loadOrderHistory}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>อัพเดท</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600">ออเดอร์ทั้งหมด</p>
            <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600">ยอดใช้จ่ายรวม</p>
            <p className="text-3xl font-bold text-gray-900">฿{stats.totalSpent.toLocaleString()}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Star className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600">ร้านโปรด</p>
            <p className="text-lg font-bold text-gray-900 truncate">
              {stats.favoriteRestaurant || 'ยังไม่มี'}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border">
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600">ค่าเฉลี่ยต่อออเดอร์</p>
            <p className="text-3xl font-bold text-gray-900">฿{Math.round(stats.averageOrderValue)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">กรอง:</span>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="all">ทุกสถานะ</option>
                <option value="completed">เสร็จสิ้น</option>
                <option value="cancelled">ยกเลิก</option>
              </select>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="all">ทุกช่วงเวลา</option>
                <option value="week">สัปดาห์ที่แล้ว</option>
                <option value="month">เดือนที่แล้ว</option>
              </select>
            </div>
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">ไม่พบประวัติการสั่งซื้อ</h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all' && dateFilter === 'all' 
                ? 'คุณยังไม่เคยสั่งอาหารกับเรา'
                : 'ไม่พบออเดอร์ที่ตรงกับเงื่อนไขการกรอง'
              }
            </p>
            <button
              onClick={() => navigate('/customer/restaurants')}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              เริ่มสั่งอาหาร
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow">
                {/* Order Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <Package className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{order.orderNumber}</h3>
                      <p className="text-sm text-gray-600">{order.restaurantName}</p>
                      <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 mt-3 md:mt-0">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {statusLabels[order.status]}
                    </span>
                    <p className="font-bold text-green-600">฿{order.totalAmount}</p>
                  </div>
                </div>

                {/* Order Items */}
                <div className="mb-4 bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-800 mb-2">รายการอาหาร:</h4>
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

                {/* Actions */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate(`/customer/tracking/${order.id}`)}
                    className="flex items-center space-x-2 bg-blue-100 text-blue-700 hover:bg-blue-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>ดูรายละเอียด</span>
                  </button>

                  {order.status === ORDER_STATUS.COMPLETED && (
                    <button
                      onClick={() => reorderItems(order)}
                      className="flex items-center space-x-2 bg-green-100 text-green-700 hover:bg-green-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>สั่งซ้ำ</span>
                    </button>
                  )}

                  {order.status === ORDER_STATUS.COMPLETED && !order.hasRating && (
                    <button 
                      onClick={() => openRatingModal(order)}
                      className="flex items-center space-x-2 bg-yellow-100 text-yellow-700 hover:bg-yellow-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Star className="w-4 h-4" />
                      <span>ให้คะแนน</span>
                    </button>
                  )}

                  {order.hasRating && (
                    <div className="flex items-center space-x-2 bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <span>ให้คะแนนแล้ว</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination (if needed) */}
        {filteredOrders.length > 10 && (
          <div className="mt-8 text-center">
            <button className="bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors">
              โหลดเพิ่มเติม
            </button>
          </div>
        )}
      </div>

      {/* Rating Modal */}
      <RatingModal />
    </div>
  );
};

export default OrderHistory;