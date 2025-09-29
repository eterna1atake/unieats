// components/MenuItemCard.jsx
import React, { useState } from 'react';
import { Plus, Minus, Star, Clock, Flame } from 'lucide-react';

const MenuItemCard = ({ menuItem, onQuantityChange, currentQuantity = 0 }) => {
  const [quantity, setQuantity] = useState(currentQuantity);
  const [imageError, setImageError] = useState(false);

  // รูป default ถ้าไม่มีรูป
  const getDefaultImage = () => {
    const foodEmojis = ['🍽️', '🍜', '🍲', '🥘', '🍛', '🍝', '🥗', '🍤', '🍖', '🥟'];
    const randomEmoji = foodEmojis[Math.floor(Math.random() * foodEmojis.length)];
    
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'%3E%3Crect width='300' height='200' fill='%23f8fafc'/%3E%3Crect x='10' y='10' width='280' height='180' fill='none' stroke='%23e2e8f0' stroke-width='2' stroke-dasharray='5,5' rx='8'/%3E%3Ctext x='150' y='110' font-family='Arial' font-size='40' fill='%23666' text-anchor='middle'%3E${randomEmoji}%3C/text%3E%3Ctext x='150' y='140' font-family='Arial' font-size='12' fill='%23999' text-anchor='middle'%3E${menuItem.name || 'เมนูอาหาร'}%3C/text%3E%3C/svg%3E`;
  };

  const handleIncrease = () => {
    const newQuantity = quantity + 1;
    setQuantity(newQuantity);
    onQuantityChange?.(menuItem.id, newQuantity);
  };

  const handleDecrease = () => {
    if (quantity > 0) {
      const newQuantity = quantity - 1;
      setQuantity(newQuantity);
      onQuantityChange?.(menuItem.id, newQuantity);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('th-TH').format(price);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300 group">
      <div className="flex">
        {/* รูปภาพเมนู */}
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex-shrink-0 overflow-hidden">
          <img 
            src={!imageError && menuItem.imageUrl ? menuItem.imageUrl : getDefaultImage()}
            alt={menuItem.name || 'เมนูอาหาร'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImageError(true)}
          />
          
          {/* Badge สำหรับเมนูพิเศษ */}
          {menuItem.isRecommended && (
            <div className="absolute top-2 left-2">
              <div className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
                <Star className="w-3 h-3 mr-1 fill-current" />
                แนะนำ
              </div>
            </div>
          )}

          {/* Badge สำหรับเมนูเผ็ด */}
          {menuItem.spicyLevel && menuItem.spicyLevel > 0 && (
            <div className="absolute top-2 right-2">
              <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
                <Flame className="w-3 h-3" />
                {menuItem.spicyLevel === 1 && '🌶️'}
                {menuItem.spicyLevel === 2 && '🌶️🌶️'}
                {menuItem.spicyLevel === 3 && '🌶️🌶️🌶️'}
              </div>
            </div>
          )}

          {/* Overlay สำหรับเมนูที่ไม่พร้อมจำหน่าย */}
          {menuItem.available === false && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <span className="text-white text-xs font-medium">ไม่พร้อมจำหน่าย</span>
            </div>
          )}
        </div>

        {/* ข้อมูลเมนู */}
        <div className="flex-1 p-4 flex flex-col justify-between min-h-28">
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-gray-800 text-base leading-tight group-hover:text-green-600 transition-colors">
                {menuItem.name || 'ชื่อเมนู'}
              </h3>
              
              {/* Rating ถ้ามี */}
              {menuItem.rating && (
                <div className="flex items-center ml-2">
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                  <span className="text-xs text-gray-600 ml-1">
                    {menuItem.rating.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
            
            {menuItem.description && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2 leading-relaxed">
                {menuItem.description}
              </p>
            )}

            {/* Tags/Options */}
            {(menuItem.tags || menuItem.options) && (
              <div className="flex flex-wrap gap-1 mb-3">
                {menuItem.tags?.map((tag, index) => (
                  <span 
                    key={index}
                    className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
                {menuItem.options?.slice(0, 2).map((option, index) => (
                  <span 
                    key={index}
                    className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-full"
                  >
                    {option}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between mt-auto">
            {/* ราคาและข้อมูลเพิ่มเติม */}
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-green-600">
                  ฿{formatPrice(menuItem.price || 0)}
                </span>
                {menuItem.originalPrice && menuItem.originalPrice > menuItem.price && (
                  <span className="text-sm text-gray-400 line-through">
                    ฿{formatPrice(menuItem.originalPrice)}
                  </span>
                )}
              </div>
              
              {/* เวลาเตรียม */}
              {menuItem.prepTime && (
                <div className="flex items-center text-xs text-gray-500 mt-1">
                  <Clock className="w-3 h-3 mr-1" />
                  <span>{menuItem.prepTime} นาที</span>
                </div>
              )}
            </div>

            {/* ปุ่มเพิ่ม/ลด */}
            {menuItem.available !== false && (
              <div className="flex items-center">
                {quantity > 0 && (
                  <>
                    <button
                      onClick={handleDecrease}
                      className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-4 h-4 text-gray-600" />
                    </button>
                    
                    <span className="mx-3 min-w-[20px] text-center font-semibold text-gray-800">
                      {quantity}
                    </span>
                  </>
                )}

                <button
                  onClick={handleIncrease}
                  className="w-8 h-8 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center text-white transition-colors shadow-sm hover:shadow-md"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ส่วนล่างสำหรับข้อมูลเพิ่มเติม */}
      {(menuItem.allergens || menuItem.nutritionInfo || menuItem.notes) && (
        <div className="px-4 pb-4 pt-0">
          {/* ข้อมูลสารก่อภูมิแพ้ */}
          {menuItem.allergens && menuItem.allergens.length > 0 && (
            <div className="mb-2">
              <p className="text-xs text-amber-600">
                ⚠️ มีส่วนผสม: {menuItem.allergens.join(', ')}
              </p>
            </div>
          )}

          {/* หมายเหตุ */}
          {menuItem.notes && (
            <p className="text-xs text-gray-500 italic">
              💡 {menuItem.notes}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default MenuItemCard;