// src/pages/customer/Restaurants.jsx
import React, { useEffect, useState } from "react";
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore";
import { db } from "../../firebase";
import { useNavigate } from "react-router-dom";

export default function Restaurants() {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState(null);
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    const col = collection(db, "restaurants");
    // ลูกค้าเห็นเฉพาะร้านที่ active
    const q = query(col, where("status", "==", "active"), orderBy("restaurantName", "asc"));

    const unsub = onSnapshot(
      q,
      (snap) => {
        setRestaurants(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        setErrorText("");
      },
      (err) => {
        console.error("restaurants snapshot error:", err);
        setRestaurants([]);
        setErrorText("ไม่สามารถโหลดรายชื่อร้านได้");
      }
    );

    return () => unsub();
  }, []);

  if (restaurants === null) {
    return <div className="p-6 text-gray-700">กำลังโหลดรายชื่อร้าน...</div>;
  }

  return (
    <div className="p-6">
      {!!errorText && (
        <div className="mb-4 p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800">
          {errorText}
        </div>
      )}

      {restaurants.length === 0 ? (
        <div className="text-gray-600">ยังไม่มีร้านที่พร้อมให้บริการ</div>
      ) : (
        <div className="grid gap-3">
          {restaurants.map(r => (
            <button
              key={r.id}
              onClick={() => navigate(`/customer/restaurants/${r.id}/menu`)} // <-- ไปหน้าเมนู พร้อม rid
              className="w-full text-left bg-white border rounded-xl p-4 hover:shadow transition"
            >
              <div className="font-bold text-gray-800">{r.restaurantName || r.username || "ร้านอาหาร"}</div>
              {r.status === "active" && (
                <div className="mt-1 inline-block text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                  พร้อมให้บริการ
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
