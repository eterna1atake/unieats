import React, { useEffect, useMemo, useState } from "react";
import { X, Plus, Minus, Check } from "lucide-react";

/**
 * หมายเหตุสำคัญเกี่ยวกับ Hooks:
 * - ห้าม early-return ก่อนประกาศ useState/useMemo/useEffect
 * - ตั้งค่า default ให้ของที่มาจาก props (เช่น foodItem.optionGroups) เสมอ
 */

const FoodDetailModal = ({ isOpen, onClose, foodItem, onAddToCart }) => {
  // ---------- STATE ----------
  const [quantity, setQuantity] = useState(1);
  const [spicyLevel, setSpicyLevel] = useState("ธรรมดา");
  const [extras, setExtras] = useState([]);
  const [specialNote, setSpecialNote] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  // ---------- DERIVED DATA (เรียก Hooks เสมอ ไม่ว่า isOpen/foodItem จะมีหรือไม่) ----------
  // ให้มีค่า default ปลอดภัย
  const optionGroups = useMemo(() => {
    // โครงสร้างจาก Firestore: menu.optionGroups = [{id, name, type, required, options:[{id,label,price}]}, ...]
    // ถ้าไม่มี ให้เป็นอาเรย์ว่าง
    return foodItem?.optionGroups ?? [];
  }, [foodItem]);

  // กลุ่มเผ็ด (single choice) — ถ้าไม่มี ให้ใช้ default เดิม
  const spicyOptions = useMemo(() => {
    // หา group ชื่อ/ประเภทเกี่ยวกับความเผ็ด
    const g =
      optionGroups.find(
        (og) =>
          og.type === "single" &&
          /เผ็ด|เผ็ดระดับ|spicy|ความเผ็ด/i.test(og.name || "")
      ) || null;

    if (g && Array.isArray(g.options) && g.options.length > 0) {
      // แปลงเป็นรูปแบบ {id,label,price}
      return g.options.map((o) => ({
        id: o.id || o.label,
        label: o.label,
        price: Number(o.price || 0),
      }));
    }

    // default ถ้าไม่ได้กำหนดในเมนู
    return [
      { id: "normal", label: "ธรรมดา", price: 0 },
      { id: "mild", label: "เผ็ดน้อย", price: 0 },
      { id: "medium", label: "เผ็ดปานกลาง", price: 0 },
      { id: "hot", label: "เผ็ดมาก", price: 0 },
      { id: "very-hot", label: "เผ็ดเป็นไฟ", price: 0 },
    ];
  }, [optionGroups]);

  // กลุ่มตัวเลือกเพิ่มเติม (multi choice)
  const extraOptions = useMemo(() => {
    const g =
      optionGroups.find(
        (og) =>
          og.type === "multi" &&
          /เพิ่ม|extra|ตัวเลือกเพิ่มเติม|topping|addon/i.test(og.name || "")
      ) || null;

    if (g && Array.isArray(g.options) && g.options.length > 0) {
      return g.options.map((o) => ({
        id: o.id || o.label,
        label: o.label,
        price: Number(o.price || 0),
      }));
    }

    // default ถ้าไม่ได้กำหนดในเมนู
    return [
      { id: "rice", label: "ข้าวสวย", price: 0 },
      { id: "egg", label: "ไข่ดาว", price: 10 },
      { id: "extra-meat", label: "เนื้อเพิ่ม", price: 20 },
      { id: "extra-veg", label: "ผักเพิ่ม", price: 10 },
      { id: "extra-basil", label: "ใบกะเพราเพิ่ม", price: 5 },
    ];
  }, [optionGroups]);

  // ---------- EFFECTS ----------
  // รีเซ็ตฟอร์มทุกครั้งที่เปิดโมดอล
  useEffect(() => {
    if (isOpen) {
      setQuantity(1);
      setSpicyLevel(spicyOptions[0]?.label || "ธรรมดา");
      setExtras([]);
      setSpecialNote("");
    }
    // spicyOptions อยู่ใน dependency เพื่อให้ default spicy ถูกต้องตามเมนู
  }, [isOpen, spicyOptions]);

  // ---------- EARLY RETURN หลังประกาศ Hooks แล้วเท่านั้น ----------
  if (!isOpen || !foodItem) return null;

  // ---------- HANDLERS ----------
  const handleExtraToggle = (extraId) => {
    setExtras((prev) =>
      prev.includes(extraId)
        ? prev.filter((id) => id !== extraId)
        : [...prev, extraId]
    );
  };

  const calculateTotalPrice = () => {
    const base = Number(foodItem?.price || 0) * quantity;

    const extrasSum = extras.reduce((sum, id) => {
      const found = extraOptions.find((e) => e.id === id);
      return sum + (found ? Number(found.price || 0) : 0);
    }, 0);

    return base + extrasSum * quantity;
  };

  const handleAddToCart = async () => {
    setIsAdding(true);

    const cartItem = {
      id: `${foodItem.id}-${Date.now()}`,
      originalId: foodItem.id,
      name: foodItem.name,
      price: Number(foodItem.price || 0),
      image: foodItem.image,
      quantity,
      spicyLevel,
      extras: extras.map((id) => {
        const e = extraOptions.find((x) => x.id === id);
        return { id, label: e?.label || id, price: Number(e?.price || 0) };
        // เก็บทั้ง id/label/price ไว้คำนวณตอนหน้า Cart
      }),
      specialNote,
      totalPrice: calculateTotalPrice(),
      restaurantId: foodItem.restaurantId,
      restaurantName: foodItem.restaurantName,
    };

    // mock delay
    await new Promise((r) => setTimeout(r, 300));
    onAddToCart?.(cartItem);
    setIsAdding(false);
    onClose?.();
  };

  // ---------- UI ----------
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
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
          {/* Food Info */}
          <div className="flex flex-col md:flex-row gap-6 mb-6">
            <div className="w-full md:w-48 h-48 flex-shrink-0">
              <img
                src={foodItem.image || "/api/placeholder/300/200"}
                alt={foodItem.name}
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                {foodItem.name}
              </h3>
              <p className="text-gray-600 mb-4">{foodItem.description}</p>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold text-green-600">
                  ฿{Number(foodItem.price || 0)}
                </span>
                <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                  พร้อมให้บริการ
                </span>
              </div>
            </div>
          </div>

          {/* Spicy Level */}
          <div className="mb-6">
            <h4 className="font-bold text-lg mb-3">ระดับความเผ็ด</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {spicyOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setSpicyLevel(option.label)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    spicyLevel === option.label
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{option.label}</span>
                    {spicyLevel === option.label && (
                      <Check className="w-4 h-4 text-green-600" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Extra Options */}
          <div className="mb-6">
            <h4 className="font-bold text-lg mb-3">ตัวเลือกเพิ่มเติม</h4>
            <div className="space-y-3">
              {extraOptions.map((option) => {
                const isSelected = extras.includes(option.id);
                return (
                  <button
                    key={option.id}
                    onClick={() => handleExtraToggle(option.id)}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                      isSelected
                        ? "border-green-500 bg-green-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            isSelected
                              ? "border-green-500 bg-green-500"
                              : "border-gray-300"
                          }`}
                        >
                          {isSelected && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </div>
                        <span className="font-medium">{option.label}</span>
                      </div>
                      {Number(option.price) > 0 && (
                        <span className="text-green-600 font-bold">
                          +฿{Number(option.price)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Special Instructions */}
          <div className="mb-6">
            <h4 className="font-bold text-lg mb-3">หมายเหตุพิเศษ</h4>
            <textarea
              value={specialNote}
              onChange={(e) => setSpecialNote(e.target.value)}
              placeholder="ระบุความต้องการพิเศษ เช่น ไม่ใส่ผัก, เผ็ดน้อย, ไม่ใส่น้ำตาล..."
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              rows={3}
            />
          </div>

          {/* Quantity */}
          <div className="mb-6">
            <h4 className="font-bold text-lg mb-3">จำนวน</h4>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xl font-bold min-w-[3rem] text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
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
              <p className="text-2xl font-bold text-green-600">
                ฿{calculateTotalPrice()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">จำนวน {quantity} รายการ</p>
              {extras.length > 0 && (
                <p className="text-xs text-gray-500">
                  มีตัวเลือกพิเศษ {extras.length} รายการ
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
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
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

export default FoodDetailModal;
