/* import React, { useState, useEffect } from "react";
import { dataStore, ORDER_STATUS } from "../../dataStore";
import {
  UserPlus,
  Trash2,
  Edit,
  Save,
  X,
  Bike,
  Package,
  Clock,
  Star,
  Phone,
  MapPin,
  CheckCircle,
  AlertCircle
} from "lucide-react"; //firebase

const Riders = () => {
  const [riders, setRiders] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRider, setEditingRider] = useState(null);
  
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    vehicle: "มอเตอร์ไซค์",
    rating: 5.0
  });

  useEffect(() => {
    loadData();
    // Refresh data every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    setLoading(true);
    try {
      const ridersData = dataStore.getRiders();
      const ordersData = dataStore.getOrders()
        .filter(order => order.status === ORDER_STATUS.READY);
      
      setRiders(ridersData);
      setOrders(ordersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      phone: "",
      vehicle: "มอเตอร์ไซค์",
      rating: 5.0
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.phone.trim()) {
      alert('กรุณากรอกชื่อและเบอร์โทรศัพท์');
      return;
    }

    try {
      if (editingRider) {
        // Update existing rider
        const updatedRider = {
          ...editingRider,
          ...formData,
          rating: parseFloat(formData.rating)
        };
        
        dataStore.updateRider(editingRider.id, updatedRider);
        alert('อัปเดตข้อมูลไรเดอร์สำเร็จ');
        setEditingRider(null);
      } else {
        // Add new rider
        const newRider = {
          ...formData,
          id: 'rider_' + Date.now(),
          status: 'available',
          currentOrderId: null,
          rating: parseFloat(formData.rating)
        };
        
        // Add to localStorage directly since dataStore doesn't have createRider
        const currentRiders = dataStore.getRiders();
        currentRiders.push(newRider);
        localStorage.setItem('riders', JSON.stringify(currentRiders));
        
        alert('เพิ่มไรเดอร์สำเร็จ');
        setShowAddForm(false);
      }
      
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error saving rider:', error);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    }
  };

  const handleEdit = (rider) => {
    setFormData({
      name: rider.name,
      phone: rider.phone,
      vehicle: rider.vehicle,
      rating: rider.rating
    });
    setEditingRider(rider);
    setShowAddForm(true);
  };

  const handleDelete = (riderId) => {
    if (window.confirm('คุณต้องการลบไรเดอร์นี้หรือไม่?')) {
      try {
        const updatedRiders = riders.filter(rider => rider.id !== riderId);
        localStorage.setItem('riders', JSON.stringify(updatedRiders));
        loadData();
        alert('ลบไรเดอร์สำเร็จ');
      } catch (error) {
        console.error('Error deleting rider:', error);
        alert('เกิดข้อผิดพลาดในการลบไรเดอร์');
      }
    }
  };

  const assignOrder = (riderId, orderId) => {
    if (!orderId) {
      alert('กรุณาเลือกออเดอร์');
      return;
    }

    try {
      // Update rider status
      dataStore.updateRider(riderId, {
        status: 'busy',
        currentOrderId: orderId
      });

      // Update order status
      const rider = riders.find(r => r.id === riderId);
      dataStore.updateOrder(orderId, {
        status: ORDER_STATUS.DELIVERING,
        riderId: riderId,
        riderName: rider.name
      });

      loadData();
      alert('มอบหมายงานสำเร็จ');
    } catch (error) {
      console.error('Error assigning order:', error);
      alert('เกิดข้อผิดพลาดในการมอบหมายงาน');
    }
  };

  const completeDelivery = (riderId) => {
    try {
      const rider = riders.find(r => r.id === riderId);
      
      if (rider.currentOrderId) {
        // Update order to completed
        dataStore.updateOrder(rider.currentOrderId, {
          status: ORDER_STATUS.COMPLETED
        });
      }

      // Update rider status
      dataStore.updateRider(riderId, {
        status: 'available',
        currentOrderId: null
      });

      loadData();
      alert('ทำเครื่องหมายเสร็จงานสำเร็จ');
    } catch (error) {
      console.error('Error completing delivery:', error);
      alert('เกิดข้อผิดพลาดในการอัปเดตสถานะ');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      available: { color: 'bg-green-100 text-green-800', label: 'ว่าง', icon: CheckCircle },
      busy: { color: 'bg-orange-100 text-orange-800', label: 'ไม่ว่าง', icon: Package },
      offline: { color: 'bg-gray-100 text-gray-800', label: 'ออฟไลน์', icon: AlertCircle }
    };
    
    const badge = badges[status] || badges.offline;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${badge.color}`}>
        <Icon className="w-4 h-4" />
        <span>{badge.label}</span>
      </span>
    );
  };

  const getRiderStats = () => {
    return {
      total: riders.length,
      available: riders.filter(r => r.status === 'available').length,
      busy: riders.filter(r => r.status === 'busy').length,
      avgRating: riders.length > 0 
        ? (riders.reduce((sum, r) => sum + (r.rating || 0), 0) / riders.length).toFixed(1)
        : 0
    };
  };

  const stats = getRiderStats();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
          <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 border animate-pulse">
              <div className="flex space-x-4">
                <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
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
    );
  }

  return (
    <div className="space-y-6">
     
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">จัดการไรเดอร์</h1>
          <p className="text-gray-600">เพิ่ม แก้ไข และมอบหมายงานให้ไรเดอร์</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingRider(null);
            setShowAddForm(true);
          }}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          <span>เพิ่มไรเดอร์ใหม่</span>
        </button>
      </div>

      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border">
          <p className="text-sm text-gray-600">ไรเดอร์ทั้งหมด</p>
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border">
          <p className="text-sm text-gray-600">ว่าง</p>
          <p className="text-2xl font-bold text-green-600">{stats.available}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border">
          <p className="text-sm text-gray-600">กำลังส่ง</p>
          <p className="text-2xl font-bold text-orange-600">{stats.busy}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border">
          <p className="text-sm text-gray-600">คะแนนเฉลี่ย</p>
          <div className="flex items-center space-x-1">
            <Star className="w-5 h-5 text-yellow-400 fill-current" />
            <p className="text-2xl font-bold text-gray-800">{stats.avgRating}</p>
          </div>
        </div>
      </div>

  
      <div className="grid gap-4">
        {riders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border">
            <Bike className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">ยังไม่มีไรเดอร์</h3>
            <p className="text-gray-600 mb-6">เพิ่มไรเดอร์เพื่อเริ่มรับออเดอร์</p>
          </div>
        ) : (
          riders.map((rider) => (
            <div key={rider.id} className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row gap-6">
                S
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                  {rider.name.charAt(0)}
                </div>

     /*           
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{rider.name}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <div className="flex items-center space-x-1">
                          <Phone className="w-4 h-4" />
                          <span>{rider.phone}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Bike className="w-4 h-4" />
                          <span>{rider.vehicle}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span>{rider.rating}</span>
                        </div>
                      </div>
                    </div>
                    {getStatusBadge(rider.status)}
                  </div>

                  
                  {rider.status === 'busy' && rider.currentOrderId && (
                    <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg mb-4">
                      <div className="flex items-center space-x-2">
                        <Package className="w-4 h-4 text-orange-600" />
                        <span className="text-orange-800 font-medium">
                          กำลังส่งออเดอร์ #{rider.currentOrderId}
                        </span>
                      </div>
                    </div>
                  )}

                  
                  <div className="flex flex-wrap items-center gap-3">
                    {rider.status === 'available' && orders.length > 0 && (
                      <div className="flex items-center space-x-2">
                        <select
                          className="px-3 py-1 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                          onChange={(e) => assignOrder(rider.id, e.target.value)}
                          defaultValue=""
                        >
                          <option value="">เลือกออเดอร์</option>
                          {orders.map(order => (
                            <option key={order.id} value={order.id}>
                              {order.orderNumber} - {order.customerName}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {rider.status === 'busy' && (
                      <button
                        onClick={() => completeDelivery(rider.id)}
                        className="flex items-center space-x-1 bg-green-100 text-green-700 hover:bg-green-200 px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>เสร็จงาน</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleEdit(rider)}
                      className="flex items-center space-x-1 bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      <span>แก้ไข</span>
                    </button>

                    <button
                      onClick={() => handleDelete(rider.id)}
                      className="flex items-center space-x-1 bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>ลบ</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
/*
      
      {orders.length > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-6">
          <div className="flex items-center space-x-3 mb-3">
            <Clock className="w-6 h-6 text-purple-600" />
            <h3 className="font-bold text-purple-800">ออเดอร์พร้อมส่ง ({orders.length} ออเดอร์)</h3>
          </div>
          <div className="space-y-2">
            {orders.slice(0, 3).map(order => (
              <div key={order.id} className="flex justify-between items-center text-sm">
                <span className="text-purple-700">{order.orderNumber} - {order.customerName}</span>
                <span className="font-medium text-purple-800">฿{order.totalAmount}</span>
              </div>
            ))}
            {orders.length > 3 && (
              <p className="text-sm text-purple-600">และอีก {orders.length - 3} ออเดอร์</p>
            )}
          </div>
        </div>
      )}

      
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">
                {editingRider ? 'แก้ไขข้อมูลไรเดอร์' : 'เพิ่มไรเดอร์ใหม่'}
              </h3>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setEditingRider(null);
                  resetForm();
                }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ชื่อไรเดอร์ *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="สมชาย ใจดี"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  เบอร์โทรศัพท์ *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="081-234-5678"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  พาหนะ
                </label>
                <select
                  value={formData.vehicle}
                  onChange={(e) => setFormData({...formData, vehicle: e.target.value})}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="มอเตอร์ไซค์">มอเตอร์ไซค์</option>
                  <option value="รถจักรยานยนต์">รถจักรยานยนต์</option>
                  <option value="จักรยาน">จักรยาน</option>
                  <option value="รถยนต์">รถยนต์</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  คะแนนเริ่มต้น
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={formData.rating}
                  onChange={(e) => setFormData({...formData, rating: e.target.value})}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  <Save className="w-4 h-4 inline mr-2" />
                  {editingRider ? 'บันทึกการแก้ไข' : 'เพิ่มไรเดอร์'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingRider(null);
                    resetForm();
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Riders; */
