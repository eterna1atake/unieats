import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { Plus, Minus, ShoppingCart } from 'lucide-react';

const AddToCartButton = ({ item, variant = 'default', size = 'md', onDetailClick = null }) => {
  const { addToCart, updateQuantity, getItemQuantity } = useCart();
  const [isLoading, setIsLoading] = useState(false);
  
  // สร้าง cartItemId ถ้าไม่มี เพื่อให้แยกรายการที่มี options ต่างกันได้
  const cartItemId = item.cartItemId || `${item.id}-default`;
  const currentQuantity = getItemQuantity(item.id, cartItemId);

  const handleAddToCart = async () => {
    // ถ้ามี onDetailClick และ item มี options ให้เปิด Modal แทน
    if (onDetailClick && (item.options || item.hasOptions || item.optionGroups)) {
      onDetailClick();
      return;
    }

    setIsLoading(true);
    try {
      // เตรียมข้อมูล item สำหรับใส่ลงตะกร้า
      const cartItem = {
        ...item,
        cartItemId: cartItemId,
        restaurantId: item.restaurantId || 'default',
        restaurantName: item.restaurantName || 'ร้านอาหาร',
        totalPrice: item.price,
        selectedOptions: [], // ไม่มี options
        specialInstructions: ''
      };

      const success = addToCart(cartItem, 1);
      if (success) {
        console.log('เพิ่มลงตะกร้าเรียบร้อย:', cartItem);
      } else {
        console.error('ไม่สามารถเพิ่มลงตะกร้าได้');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('เกิดข้อผิดพลาดในการเพิ่มสินค้า');
    } finally {
      setIsLoading(false);
    }
  };

  const handleIncrease = () => {
    try {
      updateQuantity(item.id, currentQuantity + 1, cartItemId);
    } catch (error) {
      console.error('Error increasing quantity:', error);
    }
  };

  const handleDecrease = () => {
    try {
      if (currentQuantity > 1) {
        updateQuantity(item.id, currentQuantity - 1, cartItemId);
      } else {
        updateQuantity(item.id, 0, cartItemId); // ลบออกจากตะกร้า
      }
    } catch (error) {
      console.error('Error decreasing quantity:', error);
    }
  };

  // ตรวจสอบว่า item มีข้อมูลครบหรือไม่
  if (!item || !item.id || !item.name || typeof item.price === 'undefined') {
    console.warn('Item data is incomplete:', item);
    return (
      <div className="text-red-500 text-sm">
        ข้อมูลสินค้าไม่ครบถ้วน
      </div>
    );
  }

  const sizeClasses = {
    sm: 'text-sm px-2 py-1',
    md: 'text-base px-3 py-2',
    lg: 'text-lg px-4 py-3'
  };

  const buttonSizeClass = sizeClasses[size] || sizeClasses.md;

  // แสดงปุ่มเพิ่มสินค้าเมื่อยังไม่มีในตะกร้า
  if (currentQuantity === 0) {
    if (variant === 'icon') {
      return (
        <button
          onClick={handleAddToCart}
          disabled={isLoading}
          className="bg-orange-500 hover:bg-orange-600 text-white rounded-full p-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          title="เพิ่มลงตะกร้า"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <ShoppingCart className="w-4 h-4" />
          )}
        </button>
      );
    }

    return (
      <button
        onClick={handleAddToCart}
        disabled={isLoading}
        className={`bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white rounded-lg font-medium transition-colors duration-200 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${buttonSizeClass}`}
      >
        {isLoading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>กำลังเพิ่ม...</span>
          </>
        ) : (
          <>
            <Plus className="w-4 h-4" />
            <span>
              {(onDetailClick && (item.options || item.hasOptions || item.optionGroups)) 
                ? 'เลือกตัวเลือก' 
                : 'เพิ่มลงตะกร้า'
              }
            </span>
          </>
        )}
      </button>
    );
  }

  // แสดงปุ่มปรับจำนวนแบบ compact
  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
        <button
          onClick={handleDecrease}
          className="bg-white hover:bg-gray-50 text-gray-700 rounded-md p-1 transition-colors duration-200 flex items-center justify-center"
          title="ลดจำนวน"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="text-sm font-medium min-w-[2rem] text-center">
          {currentQuantity}
        </span>
        <button
          onClick={handleIncrease}
          className="bg-orange-500 hover:bg-orange-600 text-white rounded-md p-1 transition-colors duration-200 flex items-center justify-center"
          title="เพิ่มจำนวน"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    );
  }

  // แสดงปุ่มปรับจำนวนแบบปกติ
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleDecrease}
        className="bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-full w-8 h-8 transition-colors duration-200 flex items-center justify-center"
        title="ลดจำนวน"
      >
        <Minus className="w-4 h-4" />
      </button>
      
      <span className="text-lg font-semibold min-w-[3rem] text-center">
        {currentQuantity}
      </span>
      
      <button
        onClick={handleIncrease}
        className="bg-orange-500 hover:bg-orange-600 text-white rounded-full w-8 h-8 transition-colors duration-200 flex items-center justify-center"
        title="เพิ่มจำนวน"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
};

export default AddToCartButton;