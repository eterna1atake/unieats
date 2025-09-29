// src/pages/restaurant/Menu.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus, Edit, Trash2, Save, X, Upload, Eye, EyeOff, Search, Settings, GripVertical
} from "lucide-react";

import { useAuth } from "../../AuthContext";
import {
  fetchMenus,
  createMenu,
  upsertMenu,
  deleteMenu,
  setMenuAvailability,
} from "../../services/firebaseServices";

/* =========================
 *  Inline OptionGroup Editor
 * =========================*/

const defaultSpicyGroup = () => ({
  id: `grp_${Math.random().toString(36).slice(2)}`,
  name: "ระดับความเผ็ด",
  type: "single",        // single | multi
  required: false,
  maxSelections: 1,
  choices: [
    { id: `ch_${Math.random().toString(36).slice(2)}`, label: "ธรรมดา", price: 0 },
    { id: `ch_${Math.random().toString(36).slice(2)}`, label: "เผ็ดน้อย", price: 0 },
    { id: `ch_${Math.random().toString(36).slice(2)}`, label: "เผ็ดปานกลาง", price: 0 },
    { id: `ch_${Math.random().toString(36).slice(2)}`, label: "เผ็ดมาก", price: 0 },
    { id: `ch_${Math.random().toString(36).slice(2)}`, label: "เผ็ดเป็นไฟ", price: 0 },
  ],
});

const emptyAddOnGroup = () => ({
  id: `grp_${Math.random().toString(36).slice(2)}`,
  name: "ตัวเลือกเพิ่มเติม",
  type: "multi",         // ค่าเริ่มต้นให้เลือกได้หลายอย่าง
  required: false,
  maxSelections: 0,      // 0 = ไม่จำกัด (ใช้เมื่อ type = multi)
  choices: [
    { id: `ch_${Math.random().toString(36).slice(2)}`, label: "ข้าวสวย", price: 0 },
    { id: `ch_${Math.random().toString(36).slice(2)}`, label: "ไข่ดาว", price: 10 },
  ],
});

function OptionGroupEditor({ value, onChange }) {
  const groups = value || [];

  const updateGroup = (idx, patch) => {
    const next = groups.map((g, i) => (i === idx ? { ...g, ...patch } : g));
    onChange(next);
  };

  const addGroup = (preset = "spicy") => {
    const next = [...groups, preset === "spicy" ? defaultSpicyGroup() : emptyAddOnGroup()];
    onChange(next);
  };

  const removeGroup = (idx) => {
    const next = groups.filter((_, i) => i !== idx);
    onChange(next);
  };

  const addChoice = (idx) => {
    const g = groups[idx];
    const next = [...groups];
    next[idx] = {
      ...g,
      choices: [
        ...(g.choices || []),
        { id: `ch_${Math.random().toString(36).slice(2)}`, label: "", price: 0 },
      ],
    };
    onChange(next);
  };

  const updateChoice = (gIdx, cIdx, patch) => {
    const g = groups[gIdx];
    const choices = g.choices.map((c, i) => (i === cIdx ? { ...c, ...patch } : c));
    updateGroup(gIdx, { choices });
  };

  const removeChoice = (gIdx, cIdx) => {
    const g = groups[gIdx];
    const choices = g.choices.filter((_, i) => i !== cIdx);
    updateGroup(gIdx, { choices });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-lg flex items-center gap-2">
          <Settings className="w-5 h-5" />
          ตัวเลือกเพิ่มเติม / ระดับความเผ็ด
        </h4>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => addGroup("spicy")}
            className="px-3 py-2 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 rounded-lg text-sm"
            title="เพิ่มกลุ่มระดับความเผ็ด (สำเร็จรูป)"
          >
            + กลุ่ม “ความเผ็ด”
          </button>
          <button
            type="button"
            onClick={() => addGroup("addon")}
            className="px-3 py-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg text-sm"
            title="เพิ่มกลุ่มตัวเลือกเพิ่มเติม"
          >
            + กลุ่ม “Add-on”
          </button>
        </div>
      </div>

      {groups.length === 0 && (
        <div className="p-4 border rounded-xl text-gray-600 bg-gray-50">
          ยังไม่มีตัวเลือกเพิ่มเติม กดปุ่มด้านบนเพื่อเพิ่มกลุ่มตัวเลือก
        </div>
      )}

      {groups.map((g, gIdx) => (
        <div key={g.id} className="border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <GripVertical className="w-4 h-4 text-gray-400" />
              <input
                value={g.name}
                onChange={(e) => updateGroup(gIdx, { name: e.target.value })}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="ชื่อกลุ่ม เช่น ระดับความเผ็ด / เพิ่มพิเศษ"
              />
              <select
                value={g.type}
                onChange={(e) => {
                  const type = e.target.value;
                  updateGroup(gIdx, { type, maxSelections: type === "single" ? 1 : (g.maxSelections || 0) });
                }}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="single">เลือกได้ 1 อย่าง</option>
                <option value="multi">เลือกได้หลายอย่าง</option>
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!!g.required}
                  onChange={(e) => updateGroup(gIdx, { required: e.target.checked })}
                />
                จำเป็นต้องเลือก
              </label>
              {g.type === "multi" && (
                <div className="flex items-center gap-2 text-sm">
                  <span>เลือกได้สูงสุด</span>
                  <input
                    type="number"
                    min="0"
                    value={g.maxSelections || 0}
                    onChange={(e) => updateGroup(gIdx, { maxSelections: Number(e.target.value) })}
                    className="w-20 px-2 py-1 border rounded"
                    title="0 = ไม่จำกัด"
                  />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeGroup(gIdx)}
              className="px-3 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg text-sm"
              title="ลบกลุ่มนี้"
            >
              ลบกลุ่ม
            </button>
          </div>

          {/* choices */}
          <div className="space-y-2">
            {(g.choices || []).map((c, cIdx) => (
              <div key={c.id} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-8">
                  <input
                    value={c.label}
                    onChange={(e) => updateChoice(gIdx, cIdx, { label: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="ชื่อตัวเลือก เช่น ธรรมดา / ไข่ดาว / เนื้อเพิ่ม"
                  />
                </div>
                <div className="col-span-3">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={c.price}
                    onChange={(e) => updateChoice(gIdx, cIdx, { price: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="ราคาเพิ่ม (฿)"
                  />
                </div>
                <div className="col-span-1 text-right">
                  <button
                    type="button"
                    onClick={() => removeChoice(gIdx, cIdx)}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
                    title="ลบตัวเลือก"
                  >
                    <Trash2 className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addChoice(gIdx)}
              className="mt-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm"
            >
              + เพิ่มตัวเลือก
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* =========================
 *         MAIN PAGE
 * =========================*/

const Menu = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const restaurantId = user?.uid;

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ทั้งหมด");

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: "",
    description: "",
    image: "",
    available: true,
    optionGroups: [],     // ⭐ เก็บตัวเลือกทั้งหมดไว้ที่นี่
  });

  const categories = [
    "ทั้งหมด","จานหลัก","ซุป","เครื่องดื่ม","ของหวาน","พิซซ่า","พาสต้า","ไก่ทอด","ซูชิ","ราเมน","ทอด",
  ];

  useEffect(() => {
    if (!restaurantId) return;
    loadMenu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);

  const loadMenu = async () => {
    setLoading(true);
    try {
      const menus = await fetchMenus(restaurantId);
      setMenuItems(menus.map(m => ({ optionGroups: [], ...m })));
    } catch (error) {
      console.error("Error loading menu:", error);
      alert("โหลดเมนูไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      category: "",
      description: "",
      image: "",
      available: true,
      optionGroups: [], // เริ่มว่าง
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!restaurantId) return alert("ยังไม่ทราบรหัสร้าน (uid) กรุณาเข้าสู่ระบบใหม่อีกครั้ง");

    if (!formData.name.trim() || !formData.price || !formData.category) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    try {
      const payload = {
        name: formData.name.trim(),
        price: Number(formData.price),
        category: formData.category,
        description: formData.description || "",
        image: formData.image || "",
        available: !!formData.available,
        optionGroups: formData.optionGroups || [],   // ⭐ ส่งขึ้น Firestore
      };

      if (editingItem) {
        await upsertMenu(restaurantId, editingItem.id, payload);
        alert("อัปเดตเมนูสำเร็จ");
      } else {
        // ถ้าอยากให้มี “ความเผ็ด” ติดมาด้วยเสมอตอนเพิ่มใหม่ ให้เติม preset อัตโนมัติเมื่อไม่มี
        if (!payload.optionGroups?.length) {
          payload.optionGroups = [defaultSpicyGroup()];
        }
        await createMenu(restaurantId, payload);
        alert("เพิ่มเมนูสำเร็จ");
      }

      setShowAddForm(false);
      setEditingItem(null);
      resetForm();
      await loadMenu();
    } catch (error) {
      console.error("Error saving menu item:", error);
      alert("เกิดข้อผิดพลาดในการบันทึกเมนู");
    }
  };

  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      price: item.price,
      category: item.category,
      description: item.description || "",
      image: item.image || "",
      available: !!item.available,
      optionGroups: item.optionGroups || [],   // ⭐ โหลดตัวเลือกเดิมขึ้นมาแก้
    });
    setEditingItem(item);
    setShowAddForm(true);
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm("คุณต้องการลบเมนูนี้หรือไม่?")) return;
    try {
      await deleteMenu(restaurantId, itemId);
      alert("ลบเมนูสำเร็จ");
      await loadMenu();
    } catch (error) {
      console.error("Error deleting menu item:", error);
      alert("เกิดข้อผิดพลาดในการลบเมนู");
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await setMenuAvailability(restaurantId, item.id, !item.available);
      await loadMenu();
    } catch (error) {
      console.error("Error updating availability:", error);
      alert("เกิดข้อผิดพลาดในการอัปเดตสถานะ");
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({ ...formData, image: event.target?.result || "" });
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.category || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "ทั้งหมด" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  if (!restaurantId) {
    return (
      <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-xl">
        <div className="font-medium text-yellow-800">
          ต้องเข้าสู่ระบบในสถานะ “ร้านค้า” ก่อนถึงจะจัดการเมนูได้
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
          <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="grid gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 border animate-pulse">
              <div className="flex space-x-4">
                <div className="w-20 h-20 bg-gray-200 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">จัดการเมนู</h1>
          <p className="text-gray-600">เพิ่ม แก้ไข และจัดการเมนูอาหาร</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingItem(null);
            setShowAddForm(true);
          }}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มเมนูใหม่</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl p-6 border">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหาเมนู..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">ไม่พบเมนู</h3>
            <p className="text-gray-600">ไม่พบเมนูที่ตรงกับเงื่อนไขการค้นหา</p>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-32 h-32 flex-shrink-0">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover rounded-lg border"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-100 rounded-lg flex items-center justify-center">
                      <span className="text-gray-400">ไม่มีรูป</span>
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{item.name}</h3>
                      <p className="text-green-600 font-bold text-lg">฿{item.price}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          item.available
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {item.available ? "พร้อมให้บริการ" : "หมด"}
                      </span>
                      <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                        {item.category}
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-600 mb-4">{item.description}</p>

                  <div className="flex items-center flex-wrap gap-3">
                    <button
                      onClick={() => toggleAvailability(item)}
                      className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                        item.available
                          ? "bg-red-100 text-red-700 hover:bg-red-200"
                          : "bg-green-100 text-green-700 hover:bg-green-200"
                      }`}
                    >
                      {item.available ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      <span>{item.available ? "ปิดขาย" : "เปิดขาย"}</span>
                    </button>

                    <button
                      onClick={() => handleEdit(item)}
                      className="flex items-center gap-1 bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      <span>แก้ไข</span>
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="flex items-center gap-1 bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>ลบ</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL เพิ่ม/แก้เมนู + แก้ optionGroups ในหน้าเดียวกัน */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">
                {editingItem ? "แก้ไขเมนู" : "เพิ่มเมนูใหม่"}
              </h3>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setEditingItem(null);
                  resetForm();
                }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ชื่อเมนู *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="กะเพราไก่"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ราคา (บาท) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="50"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  หมวดหมู่ *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option value="">เลือกหมวดหมู่</option>
                  {[
                    "จานหลัก","ซุป","เครื่องดื่ม","ของหวาน","พิซซ่า","พาสต้า","ไก่ทอด","ซูชิ","ราเมน","ทอด",
                  ].map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  คำอธิบาย
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows="3"
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  placeholder="รายละเอียดเมนู เช่น ส่วนผสม รสชาติ..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  รูปภาพเมนู
                </label>
                <div className="space-y-3">
                  {formData.image && (
                    <div className="w-32 h-32">
                      <img
                        src={formData.image}
                        alt="Preview"
                        className="w-full h-full object-cover rounded-lg border"
                      />
                    </div>
                  )}
                  <div className="flex items-center space-x-3">
                    <label className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg cursor-pointer transition-colors">
                      <Upload className="w-4 h-4" />
                      <span>เลือกรูปภาพ</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="url"
                      value={formData.image}
                      onChange={(e) =>
                        setFormData({ ...formData, image: e.target.value })
                      }
                      placeholder="หรือใส่ URL รูปภาพ"
                      className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="available"
                  checked={formData.available}
                  onChange={(e) =>
                    setFormData({ ...formData, available: e.target.checked })
                  }
                  className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                />
                <label htmlFor="available" className="text-sm font-medium text-gray-700">
                  พร้อมให้บริการ
                </label>
              </div>

              {/* ⭐ ส่วนแก้ไขตัวเลือก/ความเผ็ดอยู่ตรงนี้ */}
              <OptionGroupEditor
                value={formData.optionGroups}
                onChange={(next) => setFormData((p) => ({ ...p, optionGroups: next }))}
              />

              <div className="flex space-x-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  <Save className="w-4 h-4 inline mr-2" />
                  {editingItem ? "บันทึกการแก้ไข" : "เพิ่มเมนู"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingItem(null);
                    resetForm();
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;
