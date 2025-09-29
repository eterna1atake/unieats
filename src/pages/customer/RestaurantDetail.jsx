import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { dataStore } from '../../dataStore';
import { useCart } from '../../context/CartContext';
import { 
  ArrowLeft, 
  Star, 
  Clock, 
  MapPin, 
  Phone, 
  Search, 
  Filter,
  ShoppingBag,
  MessageCircle
} from 'lucide-react';
import CartHeaderButton from '../../components/CartHeaderButton';
import ItemDetailModal from '../../components/ItemDetailModal';


const RestaurantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getTotalItems } = useCart();
  
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    loadRestaurant();
  }, [id]);

  const loadRestaurant = () => {
    setLoading(true);
    try {
      const restaurants = dataStore.getRestaurants();
      const found = restaurants.find(r => r.id === id);
      setRestaurant(found || null);
    } catch (error) {
      console.error('Error loading restaurant:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm p-4">
          <div className="max-w-4xl mx-auto">
            <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
          </div>
        </div>
        <div className="max-w-4xl mx-auto p-4 space-y-6">
          <div className="h-64 bg-gray-200 rounded-2xl animate-pulse"></div>
          <div className="grid gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-4 border animate-pulse">
                <div className="flex space-x-4">
                  <div className="w-20 h-20 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">ไม่พบร้านอาหาร</h2>
          <button
            onClick={() => navigate('/customer/restaurants')}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
          >
            กลับไปหาร้านอาหาร
          </button>
        </div>
      </div>
    );
  }

  // อัปเดตหมวดหมู่ใหม่ตามที่ร้องขอ
  const categories = ['ทั้งหมด', 'เครื่องดื่ม', 'อาหารตามสั่ง', 'อาหารอีสาน', 'ของหวาน'];
  
  const filteredMenu = (restaurant.menu || []).filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ทั้งหมด' || item.category === selectedCategory;
    return matchesSearch && matchesCategory && item.available;
  });

  const handleItemClick = (item) => {
    if (!restaurant.isOpen) {
      alert('ร้านนี้ปิดให้บริการในขณะนี้');
      return;
    }
    setSelectedItem(item);
    setShowItemModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-thai">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/customer/restaurants')}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-800">{restaurant.name}</h1>
                <p className="text-sm text-gray-600">{restaurant.cuisine}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowChat(true)}
                className="p-2 hover:bg-gray-100 rounded-lg text-green-600"
              >
                <MessageCircle className="w-5 h-5" />
              </button>
              <CartHeaderButton />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Restaurant Info Card */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          {restaurant.image && (
            <div className="h-48 overflow-hidden">
              <img
                src={restaurant.image}
                alt={restaurant.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{restaurant.name}</h2>
                <p className="text-gray-600 mb-3">{restaurant.description}</p>
                
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span>{restaurant.rating || '4.5'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{restaurant.deliveryTime || '30-45 นาที'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{restaurant.address}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  restaurant.isOpen
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {restaurant.isOpen ? 'เปิดให้บริการ' : 'ปิดร้าน'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-2xl p-6 border">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="ค้นหาเมนู..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        {/* ข้อความแจ้งเตือนถ้าร้านปิด */}
        {!restaurant.isOpen && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
            <h3 className="font-bold text-red-800 mb-2">ร้านปิดในขณะนี้</h3>
            <p className="text-red-700">ร้านนี้ปิดให้บริการในขณะนี้ ไม่สามารถสั่งอาหารได้</p>
          </div>
        )}

        {/* Menu Grid */}
        <div className="grid gap-4">
          {filteredMenu.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">ไม่พบเมนู</h3>
              <p className="text-gray-600">ไม่พบเมนูที่ตรงกับเงื่อนไขการค้นหา</p>
            </div>
          ) : (
            filteredMenu.map((item) => (
              <MenuCard 
                key={item.id} 
                item={item} 
                onClick={() => handleItemClick(item)}
                disabled={!restaurant.isOpen}
              />
            ))
          )}
        </div>

        {/* Cart Summary Bar - Fixed Bottom */}
        {getTotalItems() > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 z-20">
            <div className="max-w-4xl mx-auto flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">รายการในตะกร้า</p>
                <p className="font-bold">{getTotalItems()} รายการ</p>
              </div>
              <CartHeaderButton />
            </div>
          </div>
        )}
      </div>

      {/* Item Detail Modal */}
      <ItemDetailModal
        item={selectedItem}
        isOpen={showItemModal}
        onClose={() => setShowItemModal(false)}
      />

      {/* Chat System */}
      
    </div>
  );
};

// MenuCard Component - แก้ไขให้คลิกเพื่อเปิด Modal
const MenuCard = ({ item, onClick, disabled }) => {
  return (
    <div 
      className={`bg-white rounded-2xl shadow-sm border p-6 transition-all duration-200 ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md cursor-pointer'
      }`}
      onClick={disabled ? undefined : onClick}
    >
      <div className="flex flex-col md:flex-row gap-6">
        {/* Item Image */}
        <div className="w-full md:w-32 h-32 flex-shrink-0">
          {item.image ? (
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover rounded-lg border"
            />
          ) : (
            <div className="w-full h-full bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-gray-400 text-sm">ไม่มีรูป</span>
            </div>
          )}
        </div>

        {/* Item Details */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-800 mb-1">{item.name}</h3>
              <p className="text-gray-600 mb-2">{item.description}</p>
              <div className="flex items-center space-x-4">
                <p className="text-green-600 font-bold text-lg">฿{item.price}</p>
                <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                  {item.category}
                </span>
              </div>
            </div>
          </div>

          {/* แสดงตัวเลือกที่มี */}
          {item.options && item.options.length > 0 && (
            <div className="mb-3">
              <p className="text-sm text-gray-500">
                ตัวเลือก: {item.options.join(', ')}
              </p>
            </div>
          )}

          {/* Click to view details hint */}
          {!disabled && (
            <div className="text-sm text-green-600">
              คลิกเพื่อดูรายละเอียดและเลือกตัวเลือก
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetail;