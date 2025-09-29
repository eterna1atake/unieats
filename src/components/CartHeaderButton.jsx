import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartHeaderButton = ({ className = '' }) => {
  const navigate = useNavigate();
  const { getTotalItems, getTotalPrice } = useCart();
  
  const totalItems = getTotalItems();
  const totalPrice = getTotalPrice();

  const handleCartClick = () => {
    navigate('/customer/cart');
  };

  return (
    <button
      onClick={handleCartClick}
      className={`
        relative flex items-center gap-2 bg-orange-500 hover:bg-orange-600 
        text-white px-4 py-2 rounded-lg transition-colors duration-200
        font-medium
        ${className}
      `}
    >
      <div className="relative">
        <ShoppingCart className="w-5 h-5" />
        {totalItems > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white 
                         text-xs font-bold rounded-full h-5 w-5 
                         flex items-center justify-center">
            {totalItems > 99 ? '99+' : totalItems}
          </span>
        )}
      </div>
      
      <div className="hidden sm:flex flex-col items-start">
        <span className="text-xs opacity-90">ตะกร้าของฉัน</span>
        <span className="text-sm font-semibold">
          ฿{totalPrice.toLocaleString()}
        </span>
      </div>
    </button>
  );
};

export default CartHeaderButton;