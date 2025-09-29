// src/pages/restaurant/MenuOptionEditor.jsx
import { useEffect, useState } from "react";
import {
  fetchMenu,
  addOptionGroup,
  updateOptionGroup,
  removeOptionGroup,
  addChoice,
  updateChoice,
  removeChoice,
} from "../../services/firebaseServices";

export default function MenuOptionEditor({ restaurantId, menuId }) {
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const doc = await fetchMenu(restaurantId, menuId);
      if (alive) {
        setMenu(doc);
        setLoading(false);
      }
    })();
    return () => (alive = false);
  }, [restaurantId, menuId]);

  if (loading) return <div className="p-4">กำลังโหลด...</div>;
  if (!menu) return <div className="p-4 text-red-600">ไม่พบเมนู</div>;

  const groups = menu.optionGroups || [];

  const handleAddGroup = async () => {
    setBusy(true);
    setErr("");
    try {
      const res = await addOptionGroup(restaurantId, menuId, {
        name: "กลุ่มใหม่",
        type: "single", // single | multi
        required: false,
        maxSelections: 1,
        choices: [{ label: "ตัวเลือก 1", price: 0 }],
      });
      setMenu((m) => ({ ...m, optionGroups: [...(m.optionGroups || []), res.group] }));
    } catch (e) {
      setErr(e.message || "บันทึกไม่สำเร็จ");
    }
    setBusy(false);
  };

  const handleUpdateGroup = async (gid, patch) => {
    setBusy(true);
    setErr("");
    try {
      await updateOptionGroup(restaurantId, menuId, gid, patch);
      setMenu((m) => ({
        ...m,
        optionGroups: (m.optionGroups || []).map((g) => (g.id === gid ? { ...g, ...patch } : g)),
      }));
    } catch (e) {
      setErr(e.message || "อัปเดตไม่สำเร็จ");
    }
    setBusy(false);
  };

  const handleRemoveGroup = async (gid) => {
    if (!confirm("ลบกลุ่มนี้?")) return;
    setBusy(true);
    setErr("");
    try {
      await removeOptionGroup(restaurantId, menuId, gid);
      setMenu((m) => ({
        ...m,
        optionGroups: (m.optionGroups || []).filter((g) => g.id !== gid),
      }));
    } catch (e) {
      setErr(e.message || "ลบไม่สำเร็จ");
    }
    setBusy(false);
  };

  const handleAddChoice = async (gid) => {
    setBusy(true);
    setErr("");
    try {
      await addChoice(restaurantId, menuId, gid, { label: "ตัวเลือกใหม่", price: 0 });
      // ดึงใหม่แบบ local ให้เห็นทันที (optimistic)
      setMenu((m) => ({
        ...m,
        optionGroups: (m.optionGroups || []).map((g) =>
          g.id === gid
            ? { ...g, choices: [...(g.choices || []), { id: `tmp_${Date.now()}`, label: "ตัวเลือกใหม่", price: 0 }] }
            : g
        ),
      }));
    } catch (e) {
      setErr(e.message || "เพิ่มไม่สำเร็จ");
    }
    setBusy(false);
  };

  const handleUpdateChoice = async (gid, cid, patch) => {
    setBusy(true);
    setErr("");
    try {
      await updateChoice(restaurantId, menuId, gid, cid, patch);
      setMenu((m) => ({
        ...m,
        optionGroups: (m.optionGroups || []).map((g) =>
          g.id === gid
            ? {
                ...g,
                choices: (g.choices || []).map((c) => (c.id === cid ? { ...c, ...patch } : c)),
              }
            : g
        ),
      }));
    } catch (e) {
      setErr(e.message || "อัปเดตไม่สำเร็จ");
    }
    setBusy(false);
  };

  const handleRemoveChoice = async (gid, cid) => {
    setBusy(true);
    setErr("");
    try {
      await removeChoice(restaurantId, menuId, gid, cid);
      setMenu((m) => ({
        ...m,
        optionGroups: (m.optionGroups || []).map((g) =>
          g.id === gid ? { ...g, choices: (g.choices || []).filter((c) => c.id !== cid) } : g
        ),
      }));
    } catch (e) {
      setErr(e.message || "ลบไม่สำเร็จ");
    }
    setBusy(false);
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">แก้ไขตัวเลือก: {menu.name}</h2>
        <button
          onClick={handleAddGroup}
          disabled={busy}
          className="px-3 py-2 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
        >
          + เพิ่มกลุ่มตัวเลือก
        </button>
      </div>

      {err && <div className="p-2 rounded border border-red-200 bg-red-50 text-red-700">{err}</div>}

      {(groups.length === 0) && <div className="text-gray-500">ยังไม่มีตัวเลือก กด “เพิ่มกลุ่มตัวเลือก”</div>}

      {groups.map((g) => (
        <div key={g.id} className="border rounded-lg p-3 space-y-3">
          {/* แถบหัวกลุ่ม */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              className="border rounded px-2 py-1 flex-1"
              placeholder="ชื่อกลุ่ม เช่น ระดับความเผ็ด"
              value={g.name}
              onChange={(e) => handleUpdateGroup(g.id, { name: e.target.value })}
            />
            <select
              className="border rounded px-2 py-1"
              value={g.type}
              onChange={(e) => handleUpdateGroup(g.id, { type: e.target.value })}
            >
              <option value="single">เลือกได้ 1</option>
              <option value="multi">เลือกได้หลาย</option>
            </select>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!g.required}
                onChange={(e) => handleUpdateGroup(g.id, { required: e.target.checked })}
              />
              บังคับเลือก
            </label>
            {g.type === "multi" && (
              <input
                type="number"
                min={1}
                className="border rounded px-2 py-1 w-28"
                value={g.maxSelections ?? 1}
                onChange={(e) => handleUpdateGroup(g.id, { maxSelections: Number(e.target.value) })}
                placeholder="สูงสุด"
                title="เลือกได้สูงสุด"
              />
            )}
            <button
              onClick={() => handleRemoveGroup(g.id)}
              className="ml-auto px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
            >
              ลบกลุ่ม
            </button>
          </div>

          {/* รายการช้อยส์ */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">ตัวเลือกย่อย (choices)</div>
            <button
              onClick={() => handleAddChoice(g.id)}
              className="px-2 py-1 rounded bg-gray-800 text-white"
            >
              + เพิ่มตัวเลือก
            </button>
          </div>

          {(g.choices || []).map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <input
                className="border rounded px-2 py-1 flex-1"
                placeholder="ชื่อ เช่น ไข่ดาว"
                value={c.label}
                onChange={(e) => handleUpdateChoice(g.id, c.id, { label: e.target.value })}
              />
              <input
                type="number"
                className="border rounded px-2 py-1 w-28"
                placeholder="+ราคา"
                value={c.price}
                onChange={(e) => handleUpdateChoice(g.id, c.id, { price: Number(e.target.value) })}
              />
              <button
                onClick={() => handleRemoveChoice(g.id, c.id)}
                className="px-2 py-1 rounded bg-red-500 text-white"
              >
                ลบ
              </button>
            </div>
          ))}
        </div>
      ))}

      {busy && <div className="text-sm text-gray-500">กำลังบันทึก...</div>}
    </div>
  );
}
