// ระบบจัดการข้อมูลแบบ Local Storage - เวอร์ชันอัปเดต
class DataStore {
  constructor() {
    this.initData();
  }

  initData() {
    // สร้างข้อมูลเริ่มต้นถ้ายังไม่มี
    if (!localStorage.getItem('restaurants')) {
      this.initRestaurants();
    }
    if (!localStorage.getItem('orders')) {
      localStorage.setItem('orders', JSON.stringify([]));
    }
    if (!localStorage.getItem('riders')) {
      this.initRiders();
    }
    if (!localStorage.getItem('customers')) {
      localStorage.setItem('customers', JSON.stringify([]));
    }
    if (!localStorage.getItem('chats')) {
      localStorage.setItem('chats', JSON.stringify([]));
    }
  }

  initRestaurants() {
    const restaurants = [
      {
        id: 'rest1',
        name: 'ครัวไทยแท้',
        image: 'https://images.unsplash.com/photo-1555992336-fb0d29498b13?w=400&h=300&fit=crop',
        category: 'อาหารไทย',
        rating: 4.8,
        deliveryTime: '25-35 นาที',
        deliveryFee: 15,
        minimumOrder: 100,
        qrCode: 'https://promptpay.io/0123456789', // QR Code PromptPay
        isOpen: true, // สถานะเปิด-ปิดร้าน
        address: '123 ถนนสุขุมวิท กรุงเทพฯ',
        menu: [
          {
            id: 'menu1',
            name: 'กะเพราไก่',
            price: 50,
            image: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=300&h=200&fit=crop',
            category: 'อาหารตามสั่ง',
            description: 'กะเพราไก่สับ เสิร์ฟพร้อมไข่ดาว',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          },
          {
            id: 'menu2',
            name: 'ข้าวผัดกุ้ง',
            price: 60,
            image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300&h=200&fit=crop',
            category: 'อาหารตามสั่ง',
            description: 'ข้าวผัดกุ้งสด รสชาติเข้มข้น',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          },
          {
            id: 'menu3',
            name: 'ส้มตำไทย',
            price: 45,
            image: 'https://images.unsplash.com/photo-1559314809-0f31657def5e?w=300&h=200&fit=crop',
            category: 'อาหารอีสาน',
            description: 'ส้มตำรสจัดจ้าน เผ็ดร้อน',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          },
          {
            id: 'menu4',
            name: 'ชาเย็น',
            price: 25,
            image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=300&h=200&fit=crop',
            category: 'เครื่องดื่ม',
            description: 'ชาเย็นหวานมัน รสชาติดั้งเดิม',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          },
          {
            id: 'menu5',
            name: 'ขนมหวานไทย',
            price: 35,
            image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=200&fit=crop',
            category: 'ของหวาน',
            description: 'ขนมหวานไทยหลากหลายชนิด',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          }
        ]
      },
      {
        id: 'rest2',
        name: 'เจ๊ปุ๋ยอีสานแซ่บ',
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop',
        category: 'อาหารอีสาน',
        rating: 4.7,
        deliveryTime: '30-40 นาที',
        deliveryFee: 20,
        minimumOrder: 120,
        qrCode: 'https://promptpay.io/0987654321',
        isOpen: true,
        address: '456 ถนนพระราม 4 กรุงเทพฯ',
        menu: [
          {
            id: 'menu6',
            name: 'ลาบหมู',
            price: 70,
            image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop',
            category: 'อาหารอีสาน',
            description: 'ลาบหมูสับรสเด็ด',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          },
          {
            id: 'menu7',
            name: 'น้ำตกหมู',
            price: 75,
            image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300&h=200&fit=crop',
            category: 'อาหารอีสาน',
            description: 'น้ำตกหมูย่างเด็ด',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          },
          {
            id: 'menu8',
            name: 'น้ำตาลโตนด',
            price: 40,
            image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=200&fit=crop',
            category: 'ของหวาน',
            description: 'ขนมหวานอีสานแท้',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          }
        ]
      },
      {
        id: 'rest3',
        name: 'คาเฟ่หวานใจ',
        image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop',
        category: 'เครื่องดื่ม',
        rating: 4.5,
        deliveryTime: '15-25 นาที',
        deliveryFee: 25,
        minimumOrder: 80,
        qrCode: 'https://promptpay.io/0555666777',
        isOpen: false, // ตัวอย่างร้านปิด
        address: '789 ถนนสีลม กรุงเทพฯ',
        menu: [
          {
            id: 'menu9',
            name: 'กาแฟเย็น',
            price: 45,
            image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300&h=200&fit=crop',
            category: 'เครื่องดื่ม',
            description: 'กาแฟเย็นหอมกรุ่น',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          },
          {
            id: 'menu10',
            name: 'เค้กช็อกโกแลต',
            price: 85,
            image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=200&fit=crop',
            category: 'ของหวาน',
            description: 'เค้กช็อกโกแลตหวานมัน',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          },
          {
            id: 'menu11',
            name: 'น้ำผลไม้รวม',
            price: 55,
            image: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=300&h=200&fit=crop',
            category: 'เครื่องดื่ม',
            description: 'น้ำผลไม้สดใหม่',
            available: true,
            options: ['ธรรมดา', 'พิเศษ']
          }
        ]
      }
    ];
    localStorage.setItem('restaurants', JSON.stringify(restaurants));
  }

  initRiders() {
    const riders = [
      {
        id: 'rider1',
        name: 'เอกชัย ใจดี',
        phone: '081-234-5678',
        vehicle: 'มอเตอร์ไซค์',
        status: 'available',
        currentOrderId: null,
        rating: 4.8
      },
      {
        id: 'rider2',
        name: 'ศิริพร รวดเร็ว',
        phone: '081-345-6789',
        vehicle: 'มอเตอร์ไซค์',
        status: 'available',
        currentOrderId: null,
        rating: 4.9
      }
    ];
    localStorage.setItem('riders', JSON.stringify(riders));
  }

  // RESTAURANTS
  getRestaurants() {
    return JSON.parse(localStorage.getItem('restaurants')) || [];
  }

  getRestaurant(id) {
    const restaurants = this.getRestaurants();
    return restaurants.find(r => r.id === id);
  }

  updateRestaurant(id, updates) {
    const restaurants = this.getRestaurants();
    const index = restaurants.findIndex(r => r.id === id);
    if (index !== -1) {
      restaurants[index] = { ...restaurants[index], ...updates };
      localStorage.setItem('restaurants', JSON.stringify(restaurants));
    }
    return restaurants[index];
  }

  // ORDERS
  getOrders() {
    return JSON.parse(localStorage.getItem('orders')) || [];
  }

  createOrder(orderData) {
    const orders = this.getOrders();
    const newOrder = {
      ...orderData,
      id: 'ord_' + Date.now(),
      orderNumber: 'ORD-' + String(orders.length + 1001).padStart(4, '0'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    orders.push(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));
    return newOrder;
  }

  updateOrder(orderId, updates) {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      orders[index] = { ...orders[index], ...updates, updatedAt: new Date().toISOString() };
      localStorage.setItem('orders', JSON.stringify(orders));
    }
    return orders[index];
  }

  getOrdersByStatus(status) {
    return this.getOrders().filter(o => o.status === status);
  }

  getOrdersByCustomer(customerId) {
    return this.getOrders().filter(o => o.customerId === customerId);
  }

  // CUSTOMERS
  getCustomers() {
    return JSON.parse(localStorage.getItem('customers')) || [];
  }

  createCustomer(customerData) {
    const customers = this.getCustomers();
    const newCustomer = {
      ...customerData,
      id: 'cust_' + Date.now(),
      createdAt: new Date().toISOString()
    };
    customers.push(newCustomer);
    localStorage.setItem('customers', JSON.stringify(customers));
    return newCustomer;
  }

  getCustomer(id) {
    const customers = this.getCustomers();
    return customers.find(c => c.id === id);
  }

  updateCustomer(customerId, updates) {
    const customers = this.getCustomers();
    const index = customers.findIndex(c => c.id === customerId);
    if (index !== -1) {
      customers[index] = { ...customers[index], ...updates };
      localStorage.setItem('customers', JSON.stringify(customers));
    }
    return customers[index];
  }

  // RIDERS
  getRiders() {
    return JSON.parse(localStorage.getItem('riders')) || [];
  }

  updateRider(riderId, updates) {
    const riders = this.getRiders();
    const index = riders.findIndex(r => r.id === riderId);
    if (index !== -1) {
      riders[index] = { ...riders[index], ...updates };
      localStorage.setItem('riders', JSON.stringify(riders));
    }
    return riders[index];
  }

  getAvailableRiders() {
    return this.getRiders().filter(r => r.status === 'available');
  }

  // CHAT SYSTEM
  getChats(orderId) {
    const chats = JSON.parse(localStorage.getItem('chats')) || [];
    return chats.filter(chat => chat.orderId === orderId);
  }

  createChatMessage(messageData) {
    const chats = JSON.parse(localStorage.getItem('chats')) || [];
    const newMessage = {
      id: 'chat_' + Date.now(),
      timestamp: new Date().toISOString(),
      ...messageData
    };
    chats.push(newMessage);
    localStorage.setItem('chats', JSON.stringify(chats));
    return newMessage;
  }

  // LOCATION UTILITIES
  saveCustomerLocation(customerId, location) {
    const customers = this.getCustomers();
    const customerIndex = customers.findIndex(c => c.id === customerId);
    if (customerIndex !== -1) {
      customers[customerIndex].savedLocation = location;
      localStorage.setItem('customers', JSON.stringify(customers));
    }
  }

  getCustomerLocation(customerId) {
    const customers = this.getCustomers();
    const customer = customers.find(c => c.id === customerId);
    return customer?.savedLocation || null;
  }

  // ANALYTICS
  getDailyStats(date = new Date()) {
    const dateStr = date.toISOString().split('T')[0];
    const orders = this.getOrders().filter(order => 
      order.createdAt.split('T')[0] === dateStr
    );
    
    const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    
    return {
      date: dateStr,
      totalOrders: orders.length,
      totalRevenue,
      averageOrderValue: orders.length > 0 ? totalRevenue / orders.length : 0,
      orders
    };
  }
}

export const dataStore = new DataStore();

// Status constants และ labels
export const ORDER_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted', 
  COOKING: 'cooking',
  READY: 'ready',
  DELIVERING: 'delivering',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

export const statusLabels = {
  pending: 'รอยืนยัน',
  accepted: 'รับออเดอร์แล้ว',
  cooking: 'กำลังทำอาหาร',
  ready: 'พร้อมส่ง',
  delivering: 'กำลังส่ง',
  completed: 'เสร็จสิ้น',
  cancelled: 'ยกเลิก'
};

export const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  cooking: 'bg-orange-100 text-orange-800',
  ready: 'bg-purple-100 text-purple-800',
  delivering: 'bg-indigo-100 text-indigo-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800'
};