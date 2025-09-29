import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Plus, Minus, ShoppingCart } from 'lucide-react';

const AddToCartButton = ({ item, variant = 'default', size = 'md' }) => {
  const { addToCart, updateQuantity, getItemQuantity } = useCart();
  const [isLoading, setIsLoading] = useState(false);
  
  const currentQuantity = getItemQuantity(item.id);

  const handleAddToCart = async () => {
    setIsLoading(true);
    try {
      const success = addToCart(item, 1);
      if (success) {
        // Optional: Show success toast
        console.log('เพิ่มลงตะกร้าเรียบร้อย');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleIncrease = () => {
    updateQuantity(item.id, currentQuantity + 1);
  };

  const handleDecrease = () => {
    if (currentQuantity > 1) {
      updateQuantity(item.id, currentQuantity - 1);
    } else {
      updateQuantity(item.id, 0); // This will remove the item
    }
  };

  // Size classes
  const sizeClasses = {
    sm: 'text-sm px-2 py-1',
    md: 'text-base px-3 py-2',
    lg: 'text-lg px-4 py-3'
  };

  const buttonSizeClass = sizeClasses[size] || sizeClasses.md;

  // If item is not in cart, show add button
  if (currentQuantity === 0) {
    if (variant === 'icon') {
      return (
        <button
          onClick={handleAddToCart}
          disabled={isLoading}
          className={`
            bg-orange-500 hover:bg-orange-600 text-white rounded-full p-2
            transition-colors duration-200 disabled:opacity-50
            flex items-center justify-center
          `}
        >
          <ShoppingCart className="w-4 h-4" />
        </button>
      );
    }

    return (
      <button
        onClick={handleAddToCart}
        disabled={isLoading}
        className={`
          bg-orange-500 hover:bg-orange-600 text-white rounded-lg
          font-medium transition-colors duration-200 disabled:opacity-50
          flex items-center justify-center gap-2
          ${buttonSizeClass}
        `}
      >
        <Plus className="w-4 h-4" />
        {isLoading ? 'กำลังเพิ่ม...' : 'เพิ่มลงตะกร้า'}
      </button>
    );
  }

  // If item is in cart, show quantity controls
  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
        <button
          onClick={handleDecrease}
          className="bg-white hover:bg-gray-50 text-gray-700 rounded-md p-1
                   transition-colors duration-200 flex items-center justify-center"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="text-sm font-medium min-w-[2rem] text-center">
          {currentQuantity}
        </span>
        <button
          onClick={handleIncrease}
          className="bg-orange-500 hover:bg-orange-600 text-white rounded-md p-1
                   transition-colors duration-200 flex items-center justify-center"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleDecrease}
        className="bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-full w-8 h-8
                 transition-colors duration-200 flex items-center justify-center"
      >
        <Minus className="w-4 h-4" />
      </button>
      
      <span className="text-lg font-semibold min-w-[3rem] text-center">
        {currentQuantity}
      </span>
      
      <button
        onClick={handleIncrease}
        className="bg-orange-500 hover:bg-orange-600 text-white rounded-full w-8 h-8
                 transition-colors duration-200 flex items-center justify-center"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
};

export default AddToCartButton;