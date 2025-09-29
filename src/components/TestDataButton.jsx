import React from 'react';
import { useCart } from '../context/CartContext';

const TestDataButton = () => {
  const { addToCart } = useCart();

  const addTestData = () => {
    // Test items
    const testItems = [
      {
        id: 1,
        name: 'ข้าวผัดกุ้ง',
        description: 'ข้าวผัดกุ้งสดใหม่ รสชาติเข้มข้น',
        price: 120,
        image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300',
        restaurantId: 'rest1'
      },
      {
        id: 2,
        name: 'ต้มยำกุ้ง',
        description: 'ต้มยำกุ้งรสเปรี้ยวจัด',
        price: 150,
        image: 'https://images.unsplash.com/photo-1569562211093-4ed0d0758f12?w=300',
        restaurantId: 'rest1'
      },
      {
        id: 3,
        name: 'ส้มตำไทย',
        description: 'ส้มตำไทยใส่ถั่วฝักยาว',
        price: 80,
        image: 'https://images.unsplash.com/photo-1559843831-71c4a7777637?w=300',
        restaurantId: 'rest1'
      }
    ];

    testItems.forEach(item => {
      addToCart(item, 1);
    });
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <button
        onClick={addTestData}
        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg"
      >
        เพิ่มข้อมูลทดสอบ
      </button>
    </div>
  );
};

export default TestDataButton;