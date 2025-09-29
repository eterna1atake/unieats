// src/hooks/useSelectedRestaurant.js
const KEY = "selected_restaurant_id";

export function getSelectedRestaurantId() {
  try {
    return localStorage.getItem(KEY) || null;
  } catch {
    return null;
  }
}

export function setSelectedRestaurantId(rid) {
  try {
    if (rid) localStorage.setItem(KEY, rid);
    else localStorage.removeItem(KEY);
  } catch {}
}

export function clearSelectedRestaurantId() {
  try { localStorage.removeItem(KEY); } catch {}
}

export default function useSelectedRestaurant() {
  const rid = getSelectedRestaurantId();
  return { rid, setSelectedRestaurantId, clearSelectedRestaurantId };
}
