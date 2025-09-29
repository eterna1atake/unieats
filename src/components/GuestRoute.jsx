import React from 'react';

const GuestRoute = ({ children }) => {
  // GuestRoute อนุญาตให้ทั้งผู้ที่ login และไม่ login เข้าถึงได้
  // ใช้สำหรับหน้าที่ลูกค้าสามารถดูได้โดยไม่ต้อง login ก่อน
  return children;
};

export default GuestRoute;