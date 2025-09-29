import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ItemDetailModal = ({ item, isOpen, onClose }) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  
  const { addToCart } = useCart();

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setQuantity(1);
      setSelectedOptions([]);
      setSpecialInstructions('');
    }
  }, [isOpen, item]);

  if (!isOpen || !item) return null;

  // ตัวอย่างตัวเลือกสำหรับอาหาร
  const defaultOptions = [
    { id: 'spicy-normal', label: 'ธรรมดา', price: 0, category: 'spicy' },
    { id: 'spicy-mild', label: 'เผ็ดน้อย', price: 0, category: 'spicy' },
    { id: 'spicy-medium', label: 'เผ็ดปานกลาง', price: 0, category: 'spicy' },
    { id: 'spicy-hot', label: 'เผ็ดมาก', price: 0, category: 'spicy' },
    { id: 'spicy-very-hot', label: 'เผ็ดเป็นไฟ', price: 0, category: 'spicy' },
    { id: 'rice', label: 'ข้าวสวย', price: 0, category: 'extras' },
    { id: 'fried-egg', label: 'ไข่ดาว', price: 10, category: 'extras' },
    { id: 'extra-meat', label: 'เนื้อเพิ่ม', price: 20, category: 'extras' },
    { id: 'extra-basil', label: 'ใบกะเพราเพิ่ม', price: 5, category: 'extras' }
  ];

  const options = item.options || defaultOptions;

  const handleOptionToggle = (option) => {
    setSelectedOptions(prev => {
      // If it's spicy level, replace the current spicy selection
      if (option.category === 'spicy') {
        const filtered = prev.filter(opt => opt.category !== 'spicy');
        return [...filtered, option];
      }
      // For other options, toggle them
      const exists = prev.find(opt => opt.id === option.id);
      if (exists) {
        return prev.filter(opt => opt.id !== option.id);
      } else {
        return [...prev, option];
      }
    });
  };

  const calculateTotalPrice = () => {
    const basePrice = item.price * quantity;
    const optionsPrice = selectedOptions.reduce((sum, option) => sum + option.price, 0) * quantity;
    return basePrice + optionsPrice;
  };

  const handleAddToCart = async () => {
    setIsAdding(true);
    
    try {
      // สร้าง item ใหม่พร้อม options
      const itemWithOptions = {
        ...item,
        quantity,
        // เก็บ options ในชื่อที่แตกต่างกันเพื่อให้ CartContext เดิมทำงานได้
        selectedOptionsData: selectedOptions.map(opt => ({
          id: opt.id,
          label: opt.label,
          price: opt.price,
          category: opt.category
        })),
        specialInstructionsData: specialInstructions,
        // สร้าง ID ที่ unique สำหรับ item ที่มี options
        originalId: item.id, // เก็บ ID เดิมไว้
        id: `${item.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // ID ใหม่ที่ unique
        // คำนวณราคารวม
        price: calculateTotalPrice() / quantity, // ราคาต่อหน่วยที่รวม options
        totalPriceCalculated: calculateTotalPrice(), // ราคารวมทั้งหมด
        // เพิ่มข้อมูลเพื่อแสดงใน Cart
        displayName: `${item.name}${selectedOptions.length > 0 ? ' (มีตัวเลือกพิเศษ)' : ''}`,
        optionsText: selectedOptions.map(opt => opt.label).join(', '),
        hasCustomOptions: selectedOptions.length > 0 || specialInstructions.length > 0
      };

      // เพิ่มลงตะกร้า
      const success = addToCart(itemWithOptions, quantity);
      
      if (success) {
        setTimeout(() => {
          setIsAdding(false);
          onClose();
        }, 500);
      } else {
        setIsAdding(false);
      }
      
    } catch (error) {
      console.error('Error adding item to cart:', error);
      setIsAdding(false);
    }
  };

  const spicyOptions = options.filter(opt => opt.category === 'spicy');
  const extraOptions = options.filter(opt => opt.category === 'extras');
  const selectedSpicy = selectedOptions.find(opt => opt.category === 'spicy');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-xl font-bold text-gray-800">รายละเอียดสินค้า</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Item Info */}
          <div className="flex flex-col md:flex-row gap-6 mb-6">
            <div className="w-full md:w-48 h-48 flex-shrink-0">
              <img
                src={item.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop'}
                alt={item.name}
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">{item.name}</h3>
              <p className="text-gray-600 mb-4">{item.description}</p>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold text-green-600">฿{item.price}</span>
                <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                  {item.category}
                </span>
              </div>
            </div>
          </div>

          {/* Spicy Level */}
          {spicyOptions.length > 0 && (
            <div className="mb-6">
              <h4 className="font-bold text-lg mb-3">ระดับความเผ็ด</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {spicyOptions.map((option) => {
                  const isSelected = selectedSpicy?.id === option.id;
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleOptionToggle(option)}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-green-500 bg-green-50 text-green-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{option.label}</span>
                        {isSelected && <Check className="w-4 h-4 text-green-600" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Extra Options */}
          {extraOptions.length > 0 && (
            <div className="mb-6">
              <h4 className="font-bold text-lg mb-3">ตัวเลือกเพิ่มเติม</h4>
              <div className="space-y-3">
                {extraOptions.map((option) => {
                  const isSelected = selectedOptions.some(opt => opt.id === option.id);
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleOptionToggle(option)}
                      className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                        isSelected
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            isSelected ? 'border-green-500 bg-green-500' : 'border-gray-300'
                          }`}>
                            {isSelected && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <span className="font-medium">{option.label}</span>
                        </div>
                        {option.price > 0 && (
                          <span className="text-green-600 font-bold">+฿{option.price}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Instructions */}
          <div className="mb-6">
            <h4 className="font-bold text-lg mb-3">หมายเหตุพิเศษ</h4>
            <textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="ระบุความต้องการพิเศษ เช่น ไม่ใส่ผัก, เผ็ดน้อย, ไม่ใส่น้ำตาล..."
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              rows="3"
            />
          </div>

          {/* Quantity */}
          <div className="mb-6">
            <h4 className="font-bold text-lg mb-3">จำนวน</h4>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xl font-bold min-w-[3rem] text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 bg-green-600 hover:bg-green-700 text-white rounded-full flex items-center justify-center transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t px-6 py-4 rounded-b-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">ราคารวม</p>
              <p className="text-2xl font-bold text-green-600">฿{calculateTotalPrice()}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">จำนวน {quantity} รายการ</p>
              {selectedOptions.length > 0 && (
                <p className="text-xs text-gray-500">
                  มีตัวเลือกพิเศษ {selectedOptions.length} รายการ
                </p>
              )}
            </div>
          </div>
          
          <button
            onClick={handleAddToCart}
            disabled={isAdding}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white py-4 rounded-xl font-bold transition-colors flex items-center justify-center space-x-2"
          >
            {isAdding ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>กำลังเพิ่ม...</span>
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                <span>เพิ่มลงตะกร้า - ฿{calculateTotalPrice()}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailModal;