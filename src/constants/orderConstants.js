// src/constants/orderConstants.js

// สถานะของออเดอร์
export const ORDER_STATUSES = {
  PENDING: 'pending',                    // รอยืนยัน
  PAYMENT_VERIFIED: 'payment_verified',  // ยืนยันการชำระแล้ว
  ACCEPTED: 'accepted',                  // รับออเดอร์แล้ว
  COOKING: 'cooking',                    // กำลังทำ
  READY: 'ready',                        // พร้อมส่ง
  DELIVERING: 'delivering',              // กำลังส่ง
  COMPLETED: 'completed',                // เสร็จสิ้น
  CANCELLED: 'cancelled'                 // ยกเลิก
};

// ป้ายกำกับสถานะ
export const STATUS_LABELS = {
  [ORDER_STATUSES.PENDING]: 'รอยืนยัน',
  [ORDER_STATUSES.PAYMENT_VERIFIED]: 'ยืนยันการชำระแล้ว',
  [ORDER_STATUSES.ACCEPTED]: 'รับออเดอร์แล้ว',
  [ORDER_STATUSES.COOKING]: 'กำลังทำ',
  [ORDER_STATUSES.READY]: 'พร้อมส่ง',
  [ORDER_STATUSES.DELIVERING]: 'กำลังส่ง',
  [ORDER_STATUSES.COMPLETED]: 'เสร็จสิ้น',
  [ORDER_STATUSES.CANCELLED]: 'ยกเลิก'
};

// สีสถานะ
export const STATUS_COLORS = {
  [ORDER_STATUSES.PENDING]: 'bg-yellow-100 text-yellow-800',
  [ORDER_STATUSES.PAYMENT_VERIFIED]: 'bg-blue-100 text-blue-800',
  [ORDER_STATUSES.ACCEPTED]: 'bg-green-100 text-green-800',
  [ORDER_STATUSES.COOKING]: 'bg-orange-100 text-orange-800',
  [ORDER_STATUSES.READY]: 'bg-purple-100 text-purple-800',
  [ORDER_STATUSES.DELIVERING]: 'bg-indigo-100 text-indigo-800',
  [ORDER_STATUSES.COMPLETED]: 'bg-gray-100 text-gray-800',
  [ORDER_STATUSES.CANCELLED]: 'bg-red-100 text-red-800'
};

// ประเภทการชำระเงิน
export const PAYMENT_METHODS = {
  TRANSFER: 'transfer',
  CASH: 'cash'
};

// สถานะการชำระเงิน
export const PAYMENT_STATUSES = {
  PENDING: 'pending_verification',
  VERIFIED: 'verified',
  CASH_ON_DELIVERY: 'cash_on_delivery',
  FAILED: 'failed'
};

// ระยะเวลาการทำอาหาร (นาที)
export const COOKING_TIME = 35;

// ระยะเวลาการส่ง (นาที)
export const DELIVERY_TIME = 20;