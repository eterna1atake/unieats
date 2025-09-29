// src/services/firebaseServices.js
// รวมฟังก์ชัน Firestore ที่ทั้งฝั่งร้าน/ลูกค้าเรียกใช้

import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  query,
  where,
  // orderBy,   // <-- ตัดออกเพื่อเลี่ยงการต้องสร้าง Composite Index
  limit,
} from "firebase/firestore";

import { db } from "../firebase";

/* =========================
   ร้าน / ร้านค้า (root collection: restaurants)
   ========================= */

// สร้าง/เพิ่มร้านใหม่ (แยกจาก ensureRestaurantDoc เอาไว้ใช้ตอนทำเครื่องมือแอดมิน)
export async function createRestaurant({
  uid,               // ถ้ามี uid จาก auth ให้ส่งมา ไม่มีก็ให้สุ่ม id
  restaurantName,
  username = "",
  email = "",
}) {
  const id = uid || (crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()));
  const ref = doc(db, "restaurants", id);
  await setDoc(
    ref,
    {
      uid: id,
      type: "restaurant",
      restaurantName: restaurantName || username || "ร้านใหม่",
      username,
      email,
      status: "active", // ลูกค้าดึงเฉพาะ active
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    },
    { merge: true }
  );
  return { success: true, id };
}

// อัปเดตข้อมูลร้าน
export async function updateRestaurant(uid, data) {
  const ref = doc(db, "restaurants", uid);
  await updateDoc(ref, { ...data, lastLoginAt: serverTimestamp() });
  return { success: true };
}

// เปิด/ปิดการแสดงผลในหน้า “ร้านค้า”
export async function setRestaurantActive(uid, active) {
  const ref = doc(db, "restaurants", uid);
  await updateDoc(ref, {
    status: active ? "active" : "inactive",
    lastLoginAt: serverTimestamp(),
  });
  return { success: true };
}

// ลบร้านออกจากฐานข้อมูล
export async function deleteRestaurant(uid) {
  const ref = doc(db, "restaurants", uid);
  await deleteDoc(ref);
  return { success: true };
}

// ใช้ตอนล็อกอิน/สมัคร เพื่อให้มี doc ร้านเสมอ
export async function ensureRestaurantDoc(uid, data = {}) {
  if (!uid) throw new Error("ensureRestaurantDoc: uid is required");
  const ref = doc(db, "restaurants", uid);
  const snap = await getDoc(ref);
  const base = {
    uid,
    type: "restaurant",
    status: "active",
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
    ...data,
  };
  if (!snap.exists()) {
    await setDoc(ref, base, { merge: true });
  } else {
    await updateDoc(ref, { lastLoginAt: serverTimestamp(), ...data });
  }
  return { success: true };
}

/* =========================
   เมนู (subcollection: restaurants/{uid}/menus)
   ========================= */

// ดึงเมนูทั้งหมดของร้าน (ครั้งเดียว) — ไม่ใช้ orderBy เพื่อเลี่ยง Index
export async function fetchMenus(restaurantId) {
  const colRef = collection(db, "restaurants", restaurantId, "menus");
  const snap = await getDocs(colRef);
  // จัดเรียงฝั่ง client แทน (updatedAt ใหม่ → เก่า)
  const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  return list.sort((a, b) => {
    const ta = a.updatedAt?.toMillis?.() ?? 0;
    const tb = b.updatedAt?.toMillis?.() ?? 0;
    return tb - ta;
  });
}

// subscribe เมนูของร้านแบบ realtime (ใช้ฝั่งลูกค้าเป็นหลัก)
// ไม่ใช้ orderBy เพื่อเลี่ยง Composite Index
export function listenMenusByRestaurant(
  restaurantId,
  cb,
  { onlyAvailable = true } = {}
) {
  const colRef = collection(db, "restaurants", restaurantId, "menus");
  const qRef = onlyAvailable
    ? query(colRef, where("available", "==", true))
    : query(colRef);

  return onSnapshot(
    qRef,
    (snap) => {
      const menus = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // sort ฝั่ง client (updatedAt ใหม่ → เก่า)
      menus.sort((a, b) => {
        const ta = a.updatedAt?.toMillis?.() ?? 0;
        const tb = b.updatedAt?.toMillis?.() ?? 0;
        return tb - ta;
      });
      cb(menus);
    },
    (err) => {
      console.error("listenMenusByRestaurant error:", err);
      cb([]); // กันหน้าขาว
    }
  );
}

// สร้างเมนูใหม่
export async function createMenu(restaurantId, data) {
  const colRef = collection(db, "restaurants", restaurantId, "menus");
  const payload = {
    ...data,
    available: data?.available ?? true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const added = await addDoc(colRef, payload);
  return { success: true, id: added.id };
}

// อัปเซิร์ทเมนู (แก้ไข/เพิ่มด้วย id เฉพาะ)
export async function upsertMenu(restaurantId, menuId, data) {
  const ref = doc(db, "restaurants", restaurantId, "menus", menuId);
  await setDoc(
    ref,
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  return { success: true, id: menuId };
}

// ลบเมนู
export async function deleteMenu(restaurantId, menuId) {
  const ref = doc(db, "restaurants", restaurantId, "menus", menuId);
  await deleteDoc(ref);
  return { success: true };
}

// เปิด/ปิดขายเมนู
export async function setMenuAvailability(restaurantId, menuId, available) {
  const ref = doc(db, "restaurants", restaurantId, "menus", menuId);
  await updateDoc(ref, { available, updatedAt: serverTimestamp() });
  return { success: true };
}

/* =========================
   ออเดอร์ / ไรเดอร์ (root collections: orders, riders)
   ========================= */

export const ORDER_STATUS_FS = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  COOKING: "cooking",
  READY: "ready",
  DELIVERING: "delivering",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
};

// อ่านออเดอร์ของร้านแบบ realtime — ตัด orderBy ออกเพื่อเลี่ยง Index
export function listenOrdersByRestaurant(restaurantId, cb) {
  const colRef = collection(db, "orders");
  const qRef = query(colRef, where("restaurantId", "==", restaurantId));
  return onSnapshot(
    qRef,
    (snap) => {
      const orders = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // sort client (createdAt ใหม่ → เก่า)
      orders.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() ?? 0;
        const tb = b.createdAt?.toMillis?.() ?? 0;
        return tb - ta;
      });
      cb(orders);
    },
    (err) => {
      console.error("listenOrdersByRestaurant error:", err);
      cb([]);
    }
  );
}

// ดึงออเดอร์ของร้านแบบครั้งเดียว — ตัด orderBy ออก
export async function fetchOrdersByRestaurant(restaurantId) {
  const colRef = collection(db, "orders");
  const qRef = query(colRef, where("restaurantId", "==", restaurantId));
  const snap = await getDocs(qRef);
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  // sort client (createdAt ใหม่ → เก่า)
  return list.sort((a, b) => {
    const ta = a.createdAt?.toMillis?.() ?? 0;
    const tb = b.createdAt?.toMillis?.() ?? 0;
    return tb - ta;
  });
}

// อัปเดตสถานะออเดอร์
export async function updateOrderStatusFS(orderId, status, extra = {}) {
  const ref = doc(db, "orders", orderId);
  await updateDoc(ref, {
    status,
    updatedAt: serverTimestamp(),
    ...extra,
  });
  return { success: true };
}

// ดึงไรเดอร์ว่าง
export async function fetchAvailableRiders() {
  const colRef = collection(db, "riders");
  const qRef = query(colRef, where("status", "==", "available"), limit(10));
  const snap = await getDocs(qRef);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// อัปเดตข้อมูลไรเดอร์
export async function updateRider(riderId, data) {
  const ref = doc(db, "riders", riderId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
  return { success: true };
}

// มอบหมายไรเดอร์อัตโนมัติให้ READY order → DELIVERING
export async function assignRiderAuto(orderId) {
  const riders = await fetchAvailableRiders();
  if (riders.length === 0) {
    throw new Error("ไม่มีไรเดอร์ว่างในขณะนี้");
  }
  const rider = riders[0];
  await updateRider(rider.id, { status: "busy", currentOrderId: orderId });
  await updateOrderStatusFS(orderId, ORDER_STATUS_FS.DELIVERING, {
    riderId: rider.id,
    riderName: rider.name || "",
  });
  return { success: true, rider };
}
