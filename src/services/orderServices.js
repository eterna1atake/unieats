// src/services/orderService.js
import { 
  doc, 
  updateDoc, 
  Timestamp, 
  collection, 
  query, 
  where, 
  getDocs,
  addDoc
} from "firebase/firestore";
import { db } from "../firebase";
import { ORDER_STATUSES, COOKING_TIME, DELIVERY_TIME } from "../constants/orderConstants";

export class OrderService {
  
  // อัปเดตสถานะออเดอร์
  static async updateOrderStatus(orderId, newStatus, additionalData = {}) {
    try {
      const orderRef = doc(db, "orders", orderId);
      const updateData = {
        status: newStatus,
        updatedAt: Timestamp.now(),
        ...additionalData
      };

      // เพิ่มเวลาประมาณการส่ง เมื่อเปลี่ยนเป็น cooking
      if (newStatus === ORDER_STATUSES.COOKING) {
        updateData.estimatedDeliveryTime = Timestamp.fromDate(
          new Date(Date.now() + COOKING_TIME * 60000)
        );
        updateData.cookingStartTime = Timestamp.now();
      }

      // เมื่อทำอาหารเสร็จ (ready) ให้ส่งไปยังไรเดอร์อัตโนมัติ
      if (newStatus === ORDER_STATUSES.READY) {
        updateData.readyTime = Timestamp.now();
        updateData.estimatedDeliveryTime = Timestamp.fromDate(
          new Date(Date.now() + DELIVERY_TIME * 60000)
        );
        
        // หาไรเดอร์ที่ว่างและส่งออเดอร์ไป
        const assignedRider = await this.assignRiderToOrder(orderId);
        if (assignedRider) {
          updateData.riderId = assignedRider.id;
          updateData.riderName = assignedRider.name;
          updateData.riderPhone = assignedRider.phone;
          updateData.status = ORDER_STATUSES.DELIVERING;
          updateData.deliveryStartTime = Timestamp.now();
        }
      }

      await updateDoc(orderRef, updateData);
      
      return { success: true, data: updateData };
    } catch (error) {
      console.error("Error updating order status:", error);
      throw new Error(`ไม่สามารถอัปเดตสถานะได้: ${error.message}`);
    }
  }

  // ยืนยันการชำระเงิน และเปลี่ยนเป็นกำลังทำ
  static async verifyPayment(orderId) {
    return await this.updateOrderStatus(orderId, ORDER_STATUSES.COOKING, {
      paymentVerifiedAt: Timestamp.now(),
      paymentStatus: 'verified'
    });
  }

  // รับออเดอร์
  static async acceptOrder(orderId) {
    return await this.updateOrderStatus(orderId, ORDER_STATUSES.ACCEPTED, {
      acceptedAt: Timestamp.now()
    });
  }

  // ยกเลิกออเดอร์
  static async cancelOrder(orderId, reason = '') {
    return await this.updateOrderStatus(orderId, ORDER_STATUSES.CANCELLED, {
      cancelledAt: Timestamp.now(),
      cancellationReason: reason
    });
  }

  // ส่งออเดอร์ไปยังไรเดอร์ที่ว่าง
  static async assignRiderToOrder(orderId) {
    try {
      // หาไรเดอร์ที่ว่าง (status = available)
      const ridersQuery = query(
        collection(db, "users"),
        where("userType", "==", "rider"),
        where("status", "==", "available")
      );

      const ridersSnapshot = await getDocs(ridersQuery);
      
      if (ridersSnapshot.empty) {
        console.log("ไม่มีไรเดอร์ที่ว่างในขณะนี้");
        return null;
      }

      // เลือกไรเดอร์คนแรกที่ว่าง (สามารถปรับปรุงให้เลือกตามระยะทางได้)
      const availableRider = ridersSnapshot.docs[0];
      const riderData = { id: availableRider.id, ...availableRider.data() };

      // อัปเดตสถานะไรเดอร์เป็น busy
      await updateDoc(doc(db, "users", riderData.id), {
        status: "busy",
        currentOrderId: orderId,
        updatedAt: Timestamp.now()
      });

      // สร้างการแจ้งเตือนให้ไรเดอร์
      await this.createRiderNotification(riderData.id, orderId);

      console.log(`ส่งออเดอร์ ${orderId} ไปยังไรเดอร์ ${riderData.name}`);
      
      return riderData;
    } catch (error) {
      console.error("Error assigning rider:", error);
      return null;
    }
  }

  // สร้างการแจ้งเตือนให้ไรเดอร์
  static async createRiderNotification(riderId, orderId) {
    try {
      await addDoc(collection(db, "notifications"), {
        type: "new_delivery",
        riderId: riderId,
        orderId: orderId,
        title: "ออเดอร์ใหม่",
        message: `คุณได้รับออเดอร์ใหม่ #${orderId}`,
        isRead: false,
        createdAt: Timestamp.now()
      });
    } catch (error) {
      console.error("Error creating rider notification:", error);
    }
  }

  // เสร็จสิ้นการส่ง
  static async completeDelivery(orderId, riderId) {
    try {
      // อัปเดตออเดอร์เป็นเสร็จสิ้น
      await this.updateOrderStatus(orderId, ORDER_STATUSES.COMPLETED, {
        completedAt: Timestamp.now(),
        deliveryCompletedAt: Timestamp.now()
      });

      // อัปเดตสถานะไรเดอร์เป็นว่าง
      await updateDoc(doc(db, "users", riderId), {
        status: "available",
        currentOrderId: null,
        updatedAt: Timestamp.now()
      });

      return { success: true };
    } catch (error) {
      console.error("Error completing delivery:", error);
      throw new Error(`ไม่สามารถยืนยันการส่งได้: ${error.message}`);
    }
  }

  // ดึงข้อมูลออเดอร์ตามสถานะ
  static getOrdersByStatus(orders, status) {
    return orders.filter(order => order.status === status);
  }

  // ดึงออเดอร์ที่รอดำเนินการ
  static getPendingOrders(orders) {
    return orders.filter(order => 
      order.status === ORDER_STATUSES.PENDING || 
      order.status === ORDER_STATUSES.PAYMENT_VERIFIED
    );
  }

  // ดึงออเดอร์ที่กำลังทำ
  static getActiveOrders(orders) {
    return orders.filter(order => 
      order.status === ORDER_STATUSES.ACCEPTED ||
      order.status === ORDER_STATUSES.COOKING
    );
  }

  // ดึงออเดอร์ที่พร้อมส่ง
  static getReadyOrders(orders) {
    return orders.filter(order => 
      order.status === ORDER_STATUSES.READY ||
      order.status === ORDER_STATUSES.DELIVERING
    );
  }

  // คำนวณเวลาที่ใช้ในการทำอาหาร
  static getCookingDuration(order) {
    if (!order.cookingStartTime || !order.readyTime) return null;
    
    const start = order.cookingStartTime.toDate();
    const end = order.readyTime.toDate();
    const durationMinutes = Math.round((end - start) / 60000);
    
    return durationMinutes;
  }

  // แปลงเวลา Timestamp เป็นรูปแบบที่อ่านได้
  static formatTimestamp(timestamp) {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('th-TH', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}