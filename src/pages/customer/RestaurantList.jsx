// src/pages/customer/RestaurantList.jsx
import React, { useEffect, useState } from "react";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../../firebase";
import { useNavigate } from "react-router-dom";
import { Clock, MapPin, Star } from "lucide-react";

export default function RestaurantList() {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState(null); // null = loading

  useEffect(() => {
    const run = async () => {
      try {
        // ดึงเฉพาะร้านที่ active
        const col = collection(db, "restaurants");
        const q = query(col, where("status", "==", "active"), orderBy("restaurantName", "asc"));
        const snap = await getDocs(q);
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setRestaurants(list);
      } catch (e) {
        console.error(e);
        setRestaurants([]); // ให้แสดงเป็นว่างเพื่อไม่ค้างโหลด
      }
    };
    run();
  }, []);

  // รูป default ถ้าไม่มีรูป
  const getDefaultImage = () => {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23f3f4f6'/%3E%3Ctext x='200' y='100' font-family='Arial' font-size='40' fill='%23666' text-anchor='middle'%3E🍽️%3C/text%3E%3Ctext x='200' y='130' font-family='Arial' font-size='14' fill='%23999' text-anchor='middle'%3Eร้านอาหาร%3C/text%3E%3C/svg%3E";
  };

  if (restaurants === null) {
    return (
      <div className="p-6">
        <div className="h-10 w-56 bg-gray-200 rounded animate-pulse mb-6" />
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white border rounded-2xl overflow-hidden animate-pulse">
              <div className="h-48 bg-gray-200" />
              <div className="p-4">
                <div className="h-6 bg-gray-200 rounded mb-2" />
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (restaurants.length === 0) {
    return (
      <div className="p-6 text-center">
        <div className="text-6xl mb-4">🍽️</div>
        <div className="text-gray-600 text-lg">ยังไม่มีร้านที่เปิดให้บริการ</div>
        <div className="text-gray-500 text-sm mt-2">กรุณาลองใหม่อีกครั้งในภายหลัง</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">ร้านอาหาร</h1>
      
      <div className="grid gap-6">
        {restaurants.map((r) => (
          <button
            key={r.id}
            onClick={() => navigate(`/customer/restaurants/${r.id}/menu`)}
            className="text-left bg-white border rounded-2xl overflow-hidden hover:shadow-lg transition-shadow group"
          >
            <div className="flex">
              {/* รูปภาพร้าน */}
              <div className="w-32 h-32 sm:w-40 sm:h-40 flex-shrink-0 overflow-hidden">
                <img 
                  src={r.imageUrl || getDefaultImage()}
                  alt={r.restaurantName || r.username || 'ร้านอาหาร'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = getDefaultImage();
                  }}
                />
              </div>

              {/* ข้อมูลร้าน */}
              <div className="flex-1 p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-lg text-gray-800 group-hover:text-green-600 transition-colors">
                    {r.restaurantName || r.username || r.id}
                  </h3>
                  
                  {/* Rating (ถ้ามี) */}
                  {r.rating && (
                    <div className="flex items-center text-yellow-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="ml-1 text-sm font-medium">{r.rating.toFixed(1)}</span>
                    </div>
                  )}
                </div>

                {/* คำอธิบาย */}
                {r.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {r.description}
                  </p>
                )}

                {/* ข้อมูลเพิ่มเติม */}
                <div className="space-y-1">
                  {/* เวลาเปิด-ปิด */}
                  {(r.openTime && r.closeTime) && (
                    <div className="flex items-center text-xs text-gray-500">
                      <Clock className="w-3 h-3 mr-1" />
                      <span>เปิด {r.openTime} - {r.closeTime}</span>
                    </div>
                  )}

                  {/* ที่อยู่ */}
                  {r.address && (
                    <div className="flex items-start text-xs text-gray-500">
                      <MapPin className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-1">{r.address}</span>
                    </div>
                  )}

                  {/* ค่าส่งและยอดขั้นต่ำ */}
                  <div className="flex gap-4 text-xs text-gray-600 mt-2">
                    {r.deliveryFee !== undefined && (
                      <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded">
                        ค่าส่ง ฿{r.deliveryFee}
                      </span>
                    )}
                    {r.minimumOrder && (
                      <span className="bg-green-50 text-green-700 px-2 py-1 rounded">
                        ขั้นต่ำ ฿{r.minimumOrder}
                      </span>
                    )}
                  </div>
                </div>

                {/* ปุ่มเลือก */}
                <div className="text-xs text-green-600 mt-3 font-medium">
                  แตะเพื่อดูเมนู →
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}