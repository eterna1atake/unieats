import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { dataStore } from "../../dataStore";
import { 
  ArrowLeft, 
  MapPin, 
  Navigation, 
  Phone, 
  Package,
  Clock,
  Route,
  AlertCircle
} from "lucide-react";

const DeliveryMap = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [estimatedTime, setEstimatedTime] = useState('15-20 นาที');
  const navigate = useNavigate();

  useEffect(() => {
    loadOrder();
    getCurrentLocation();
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

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          // Use mock location for Bangkok
          setCurrentLocation({
            lat: 13.7563,
            lng: 100.5018
          });
        }
      );
    } else {
      // Fallback location
      setCurrentLocation({
        lat: 13.7563,
        lng: 100.5018
      });
    }
  };

  const openGoogleMaps = () => {
    if (order?.customerAddress) {
      const encodedAddress = encodeURIComponent(order.customerAddress);
      const url = currentLocation
        ? `https://maps.google.com/maps?saddr=${currentLocation.lat},${currentLocation.lng}&daddr=${encodedAddress}&dirflg=d`
        : `https://maps.google.com/?q=${encodedAddress}`;
      
      window.open(url, '_blank');
    }
  };

  const callCustomer = () => {
    if (order?.customerPhone) {
      window.location.href = `tel:${order.customerPhone}`;
    }
  };

  const reportProblem = () => {
    const problems = [
      'ไม่สามารถติดต่อลูกค้าได้',
      'หาที่อยู่ไม่เจอ',
      'ลูกค้าไม่อยู่',
      'ที่อยู่ไม่ถูกต้อง',
      'อื่นๆ'
    ];
    
    const selectedProblem = prompt(
      'เลือกปัญหาที่พบ:\n' + 
      problems.map((p, i) => `${i + 1}. ${p}`).join('\n') +
      '\n\nกรอกหมายเลข 1-5:'
    );
    
    if (selectedProblem && selectedProblem >= 1 && selectedProblem <= 5) {
      alert(`รายงานปัญหา: ${problems[selectedProblem - 1]}\nระบบจะแจ้งไปยังทีมสนับสนุน`);
    }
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
          <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate(`/rider/order/${id}`)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-800">แผนที่จัดส่ง</h1>
                <p className="text-sm text-gray-600">{order.orderNumber}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={callCustomer}
                className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span className="hidden md:inline">โทรลูกค้า</span>
              </button>
              
              <button
                onClick={openGoogleMaps}
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Navigation className="w-4 h-4" />
                <span className="hidden md:inline">Google Maps</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Map Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">เส้นทางการจัดส่ง</h3>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>{estimatedTime}</span>
                </div>
              </div>

              {/* Mock Map */}
              <div className="relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h4 className="text-lg font-bold text-gray-600 mb-2">แผนที่การจัดส่ง</h4>
                    <p className="text-gray-500 mb-4">คลิกปุ่ม "Google Maps" เพื่อเปิดแผนที่จริง</p>
                    <button
                      onClick={openGoogleMaps}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
                    >
                      <Navigation className="w-5 h-5" />
                      <span>เปิด Google Maps</span>
                    </button>
                  </div>
                </div>

                {/* Mock route indicators */}
                <div className="absolute top-4 left-4 bg-green-600 text-white p-2 rounded-full">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
                <div className="absolute bottom-4 right-4 bg-red-600 text-white p-2 rounded-full">
                  <MapPin className="w-4 h-4" />
                </div>
                
                {/* Mock path */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <path
                    d="M 50 50 Q 200 150 350 300"
                    stroke="#3B82F6"
                    strokeWidth="3"
                    strokeDasharray="10,5"
                    fill="none"
                  />
                </svg>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <button
                  onClick={reportProblem}
                  className="flex items-center justify-center space-x-2 bg-yellow-100 text-yellow-700 hover:bg-yellow-200 py-3 px-4 rounded-lg transition-colors"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>รายงานปัญหา</span>
                </button>
                
                <button
                  onClick={() => setEstimatedTime('กำลังคำนวณ...')}
                  className="flex items-center justify-center space-x-2 bg-purple-100 text-purple-700 hover:bg-purple-200 py-3 px-4 rounded-lg transition-colors"
                >
                  <Route className="w-4 h-4" />
                  <span>คำนวณเส้นทางใหม่</span>
                </button>
              </div>
            </div>
          </div>

          {/* Order Details Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Customer Info */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h4 className="font-bold text-gray-800 mb-4">ข้อมูลลูกค้า</h4>
              <div className="space-y-3">
                <div>
                  <p className="font-medium text-gray-800">{order.customerName}</p>
                  <p className="text-sm text-gray-600">{order.customerPhone}</p>
                </div>
                
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <MapPin className="w-4 h-4 text-red-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-800">ที่อยู่จัดส่ง:</p>
                      <p className="text-sm text-gray-700">{order.customerAddress}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h4 className="font-bold text-gray-800 mb-4">สรุปออเดอร์</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Package className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">{order.items.length} รายการ</span>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-green-600">฿{order.totalAmount}</p>
                  <p className="text-xs text-gray-500">รวมค่าส่ง</p>
                </div>
              </div>
            </div>

            {/* Delivery Instructions */}
            {order.specialInstructions && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
                <h4 className="font-bold text-yellow-800 mb-3">หมายเหตุพิเศษ</h4>
                <p className="text-sm text-yellow-700">{order.specialInstructions}</p>
              </div>
            )}

            {/* Navigation Stats */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h4 className="font-bold text-gray-800 mb-4">ข้อมูลการเดินทาง</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">ระยะทาง:</span>
                  <span className="font-medium">3.5 กม.</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">เวลาโดยประมาณ:</span>
                  <span className="font-medium">{estimatedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ค่าน้ำมัน:</span>
                  <span className="font-medium">฿15</span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between font-bold">
                    <span>กำไรสุทธิ:</span>
                    <span className="text-green-600">฿{25 + Math.round(order.totalAmount * 0.1) - 15}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Contacts */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h4 className="font-bold text-gray-800 mb-4">ติดต่อฉุกเฉิน</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">ศูนย์ควบคุม:</span>
                  <button 
                    onClick={() => window.location.href = 'tel:1234'}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    1234
                  </button>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">ร้านอาหาร:</span>
                  <button 
                    onClick={() => window.location.href = 'tel:025551234'}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    02-555-1234
                  </button>
                </div>
              </div>
            </div>

            {/* Complete Delivery */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <button
                onClick={() => navigate(`/rider/order/${order.id}`)}
                className="w-full bg-green-600 text-white py-4 rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center justify-center space-x-2"
              >
                <Package className="w-5 h-5" />
                <span>กลับไปหน้าออเดอร์</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Tips */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-2xl p-6">
          <h4 className="font-bold text-blue-800 mb-3">เคล็ดลับการจัดส่ง</h4>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-700">
            <div>• ตรวจสอบเส้นทางก่อนออกเดินทาง</div>
            <div>• โทรแจ้งลูกค้าเมื่อใกล้ถึง</div>
            <div>• ถ่ายรูปหน้าบ้านเมื่อส่งแล้ว</div>
            <div>• ระวังการจราจรและขับขี่ปลอดภัย</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryMap;