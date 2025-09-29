// src/pages/customer/RestaurantMenu.jsx
import React, { useEffect, useRef, useState } from "react";
import { collection, onSnapshot, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../../firebase";
import { useNavigate, useParams } from "react-router-dom";
import {
  getSelectedRestaurantId,
  setSelectedRestaurantId,
} from "../../hooks/useSelectedRestaurant";

export default function RestaurantMenu() {
  const params = useParams();              // <-- รับ rid จาก URL
  const navigate = useNavigate();
  const [menus, setMenus] = useState(null);
  const [errorText, setErrorText] = useState("");
  const unsubRef = useRef(null);

  // resolve rid: URL param > localStorage
  const rid =
    (params && params.rid) ||
    getSelectedRestaurantId();

  // ถ้ามี rid จาก URL ให้จำเก็บไว้ใน localStorage ทันที
  useEffect(() => {
    if (params?.rid) setSelectedRestaurantId(params.rid);
  }, [params?.rid]);

  // ถ้าไม่รู้ rid เลย → พาไปหน้าเลือกร้าน
  useEffect(() => {
    if (!rid) {
      navigate("/customer/restaurants", { replace: true });
    }
  }, [rid, navigate]);

  // subscribe เมนู
  useEffect(() => {
    if (!rid) return;

    const col = collection(db, "restaurants", rid, "menus");
    const qMain = query(col, where("available", "==", true), orderBy("updatedAt", "desc"));

    // เคลียร์ของเดิม
    setMenus(null);
    setErrorText("");

    // subscribe
    const unsub = onSnapshot(
      qMain,
      (snap) => {
        setMenus(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      async (err) => {
        console.error("Menu snapshot error:", err?.code || err?.message || err);

        // ถ้าเจอ failed-precondition (ยังไม่ได้สร้าง index) → fallback แบบไม่ sort
        if (err?.code === "failed-precondition") {
          try {
            const fallbackSnap = await getDocs(query(col, where("available", "==", true)));
            setMenus(fallbackSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
            setErrorText("กำลังแสดงข้อมูลแบบไม่จัดเรียง (index ยังไม่เสร็จ)");
          } catch (e) {
            setErrorText("ไม่สามารถดึงเมนูได้ (โปรดตรวจสอบสิทธิ์/กฎ Firestore)");
            setMenus([]);
          }
        } else {
          setErrorText("ไม่สามารถดึงเมนูได้ (โปรดตรวจสอบสิทธิ์/กฎ Firestore)");
          setMenus([]);
        }
      }
    );

    unsubRef.current = unsub;
    return () => unsub && unsub();
  }, [rid]);

  // safety timeout กันหมุนค้าง (เผื่อเกิด edge case)
  useEffect(() => {
    const t = setTimeout(() => {
      if (menus === null && !errorText) {
        setErrorText("โหลดนานผิดปกติ โปรดรีเฟรชหรือตรวจสอบการเชื่อมต่อ");
        setMenus([]);
      }
    }, 10000);
    return () => clearTimeout(t);
  }, [menus, errorText]);

  if (!rid) return null; // มี redirect ไปแล้ว

  if (menus === null) {
    return (
      <div className="p-6 text-gray-700">
        กำลังโหลดเมนู...
      </div>
    );
  }

  return (
    <div className="p-6 grid gap-4">
      {!!errorText && (
        <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800">
          {errorText}
        </div>
      )}

      {menus.length === 0 ? (
        <div>ร้านนี้ยังไม่มีเมนูเปิดขาย</div>
      ) : (
        menus.map((m) => (
          <div key={m.id} className="bg-white border rounded-xl p-4">
            <div className="font-bold">
              {m.name} <span className="text-green-600">฿{m.price}</span>
            </div>
            {!!m.description && (
              <div className="text-sm text-gray-600">{m.description}</div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
