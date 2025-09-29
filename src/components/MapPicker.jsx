import React, { useState, useEffect } from 'react';
import { MapPin, Search, Navigation, X, CheckCircle } from 'lucide-react';

const MapPicker = ({ isOpen, onClose, onLocationSelect, defaultLocation }) => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentLocation, setCurrentLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (defaultLocation) {
      setSelectedLocation(defaultLocation);
    }
  }, [defaultLocation]);

  useEffect(() => {
    if (isOpen) {
      getCurrentLocation();
    }
  }, [isOpen]);

  const getCurrentLocation = () => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            address: 'ตำแหน่งปัจจุบัน'
          };
          setCurrentLocation(location);
          if (!selectedLocation) {
            setSelectedLocation(location);
          }
          setLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          // Default to Bangkok
          const defaultLoc = {
            lat: 13.7563,
            lng: 100.5018,
            address: 'กรุงเทพมหานคร'
          };
          setCurrentLocation(defaultLoc);
          if (!selectedLocation) {
            setSelectedLocation(defaultLoc);
          }
          setLoading(false);
        }
      );
    } else {
      // Geolocation not supported
      const defaultLoc = {
        lat: 13.7563,
        lng: 100.5018,
        address: 'กรุงเทพมหานคร'
      };
      setCurrentLocation(defaultLoc);
      if (!selectedLocation) {
        setSelectedLocation(defaultLoc);
      }
      setLoading(false);
    }
  };

  const handleMapClick = (e) => {
    // Mock map click - in real implementation, this would use Google Maps API
    const mockLocation = {
      lat: 13.7563 + (Math.random() - 0.5) * 0.1,
      lng: 100.5018 + (Math.random() - 0.5) * 0.1,
      address: `${Math.floor(Math.random() * 999) + 1} ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพมหานคร 10110`
    };
    setSelectedLocation(mockLocation);
  };

  const searchLocation = () => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    // Mock search - in real implementation, this would use Google Places API
    setTimeout(() => {
      const mockResult = {
        lat: 13.7563 + (Math.random() - 0.5) * 0.1,
        lng: 100.5018 + (Math.random() - 0.5) * 0.1,
        address: searchQuery
      };
      setSelectedLocation(mockResult);
      setLoading(false);
    }, 1000);
  };

  const handleConfirm = () => {
    if (selectedLocation) {
      onLocationSelect(selectedLocation);
      onClose();
    }
  };

  const popularLocations = [
    { name: 'สยามพารากอน', address: '991 ถนนพระราม 1 ปทุมวัน กรุงเทพฯ' },
    { name: 'เซ็นทรัลเวิลด์', address: '4 ถนนราชดำริ ปทุมวัน กรุงเทพฯ' },
    { name: 'MBK Center', address: '444 ถนนพญาไท ปทุมวัน กรุงเทพฯ' },
    { name: 'เทอร์มินอล 21', address: '2 ถนนสุขุมวิท คลองเตย กรุงเทพฯ' }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-xl font-bold text-gray-800">เลือกที่อยู่จัดส่ง</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1">
          {/* Sidebar */}
          <div className="w-1/3 border-r p-6 overflow-y-auto">
            {/* Search */}
            <div className="mb-6">
              <div className="flex space-x-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ค้นหาที่อยู่..."
                    className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    onKeyPress={(e) => e.key === 'Enter' && searchLocation()}
                  />
                </div>
                <button
                  onClick={searchLocation}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg transition-colors disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Current Location */}
            {currentLocation && (
              <div className="mb-6">
                <button
                  onClick={() => setSelectedLocation(currentLocation)}
                  className="w-full flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Navigation className="w-5 h-5 text-blue-600" />
                  <div className="text-left">
                    <p className="font-medium text-gray-800">ใช้ตำแหน่งปัจจุบัน</p>
                    <p className="text-sm text-gray-600">{currentLocation.address}</p>
                  </div>
                </button>
              </div>
            )}

            {/* Popular Locations */}
            <div className="mb-6">
              <h4 className="font-bold text-gray-800 mb-3">สถานที่ยอดนิยม</h4>
              <div className="space-y-2">
                {popularLocations.map((location, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedLocation({
                      lat: 13.7563 + index * 0.01,
                      lng: 100.5018 + index * 0.01,
                      address: location.address
                    })}
                    className="w-full text-left p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <p className="font-medium text-gray-800">{location.name}</p>
                    <p className="text-sm text-gray-600">{location.address}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Location */}
            {selectedLocation && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-800">ที่อยู่ที่เลือก</p>
                    <p className="text-sm text-green-700">{selectedLocation.address}</p>
                    <p className="text-xs text-green-600 mt-1">
                      Lat: {selectedLocation.lat.toFixed(6)}, Lng: {selectedLocation.lng.toFixed(6)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Map */}
          <div className="flex-1 relative">
            <div 
              className="w-full h-full bg-gray-100 flex items-center justify-center cursor-crosshair"
              onClick={handleMapClick}
            >
              <div className="text-center">
                <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-bold text-gray-600 mb-2">แผนที่ (Demo)</h4>
                <p className="text-gray-500 mb-4">คลิกบนแผนที่เพื่อเลือกตำแหน่ง</p>
                <div className="bg-white rounded-lg p-4 shadow-sm max-w-sm mx-auto">
                  <p className="text-sm text-gray-600">
                    ในการใช้งานจริง จะแสดงแผนที่ Google Maps ที่สามารถ:
                  </p>
                  <ul className="text-xs text-gray-500 mt-2 text-left">
                    <li>• ปักหมุดตำแหน่ง</li>
                    <li>• ค้นหาสถานที่</li>
                    <li>• แสดงตำแหน่งปัจจุบัน</li>
                    <li>• ลากเพื่อปรับตำแหน่ง</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Selected pin indicator */}
            {selectedLocation && (
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <MapPin className="w-8 h-8 text-red-600 drop-shadow-lg" />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t p-6">
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleConfirm}
              disabled={!selectedLocation}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span>ยืนยันที่อยู่</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPicker;