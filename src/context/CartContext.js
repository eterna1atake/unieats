import React, { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

// Cart actions
export const CART_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  LOAD_CART: 'LOAD_CART'
};

// Cart reducer
function cartReducer(state, action) {
  switch (action.type) {
    case CART_ACTIONS.ADD_ITEM: {
      const { item, quantity = 1 } = action.payload;
      
      // สร้าง unique key สำหรับ item ที่มี options
      const itemKey = item.cartItemId || `${item.id}-${item.restaurantId}`;
      
      const existingItemIndex = state.items.findIndex(cartItem => {
        if (item.cartItemId) {
          return cartItem.cartItemId === item.cartItemId;
        }
        return cartItem.id === item.id && 
               cartItem.restaurantId === item.restaurantId &&
               !cartItem.cartItemId; // สำหรับ items ธรรมดาที่ไม่มี options
      });

      if (existingItemIndex > -1) {
        // Update existing item quantity
        const updatedItems = state.items.map((cartItem, index) =>
          index === existingItemIndex
            ? { ...cartItem, quantity: cartItem.quantity + (item.quantity || quantity) }
            : cartItem
        );
        return { ...state, items: updatedItems };
      } else {
        // Add new item
        const newItem = {
          ...item,
          quantity: item.quantity || quantity,
          cartItemId: item.cartItemId || undefined // เก็บ cartItemId ถ้ามี
        };
        
        return {
          ...state,
          items: [...state.items, newItem],
          restaurantId: item.restaurantId // Set restaurant ID for the cart
        };
      }
    }

    case CART_ACTIONS.REMOVE_ITEM: {
      const { itemId, cartItemId } = action.payload;
      const updatedItems = state.items.filter(item => {
        if (cartItemId) {
          return item.cartItemId !== cartItemId;
        }
        return item.id !== itemId;
      });
      
      return {
        ...state,
        items: updatedItems,
        restaurantId: updatedItems.length === 0 ? null : state.restaurantId
      };
    }

    case CART_ACTIONS.UPDATE_QUANTITY: {
      const { itemId, quantity, cartItemId } = action.payload;
      
      if (quantity <= 0) {
        return cartReducer(state, {
          type: CART_ACTIONS.REMOVE_ITEM,
          payload: { itemId, cartItemId }
        });
      }

      const updatedItems = state.items.map(item => {
        if (cartItemId) {
          return item.cartItemId === cartItemId ? { ...item, quantity } : item;
        }
        return item.id === itemId && !item.cartItemId ? { ...item, quantity } : item;
      });
      
      return { ...state, items: updatedItems };
    }

    case CART_ACTIONS.CLEAR_CART:
      return {
        items: [],
        restaurantId: null
      };

    case CART_ACTIONS.LOAD_CART:
      return action.payload || initialState;

    default:
      return state;
  }
}

// Initial state
const initialState = {
  items: [],
  restaurantId: null
};

export function CartProvider({ children }) {
  const [cartState, dispatch] = useReducer(cartReducer, initialState);
  
  // Debug log
  console.log('CartProvider mounted, cartState:', cartState);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        if (parsedCart && typeof parsedCart === 'object') {
          dispatch({ type: CART_ACTIONS.LOAD_CART, payload: parsedCart });
        }
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
        localStorage.removeItem('cart'); // ลบข้อมูลเสียหาย
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartState));
  }, [cartState]);

  // Helper functions
  const addToCart = (item, quantity = 1) => {
    if (!item || !item.id) {
      console.error('Invalid item passed to addToCart:', item);
      return false;
    }

    // Check if adding from different restaurant
    if (cartState.restaurantId && cartState.restaurantId !== item.restaurantId) {
      const confirmed = window.confirm(
        'คุณมีสินค้าจากร้านอื่นในตะกร้าแล้ว ต้องการล้างตะกร้าและเพิ่มสินค้าจากร้านนี้หรือไม่?'
      );
      if (confirmed) {
        dispatch({ type: CART_ACTIONS.CLEAR_CART });
      } else {
        return false;
      }
    }
    
    dispatch({
      type: CART_ACTIONS.ADD_ITEM,
      payload: { item, quantity }
    });
    return true;
  };

  const removeFromCart = (itemId, cartItemId = null) => {
    dispatch({
      type: CART_ACTIONS.REMOVE_ITEM,
      payload: { itemId, cartItemId }
    });
  };

  const updateQuantity = (itemId, quantity, cartItemId = null) => {
    dispatch({
      type: CART_ACTIONS.UPDATE_QUANTITY,
      payload: { itemId, quantity, cartItemId }
    });
  };

  const clearCart = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_CART });
  };

  // Calculate totals
  const getTotalItems = () => {
    const items = cartState.items || [];
    return items.reduce((total, item) => total + (item.quantity || 0), 0);
  };

  const getTotalPrice = () => {
    const items = cartState.items || [];
    return items.reduce((total, item) => {
      // ใช้ totalPrice ถ้ามี (สำหรับ items ที่มี options) หรือ price * quantity
      const itemTotal = item.totalPrice || ((item.price || 0) * (item.quantity || 0));
      return total + itemTotal;
    }, 0);
  };

  const getItemQuantity = (itemId, cartItemId = null) => {
    const items = cartState.items || [];
    const item = items.find(cartItem => {
      if (cartItemId) {
        return cartItem.cartItemId === cartItemId;
      }
      return cartItem.id === itemId && !cartItem.cartItemId;
    });
    return item ? item.quantity || 0 : 0;
  };

  // เพิ่มฟังก์ชันตรวจสอบว่า item อยู่ในตะกร้าหรือไม่
  const isInCart = (itemId, cartItemId = null) => {
    const items = cartState.items || [];
    if (cartItemId) {
      return items.some(item => item.cartItemId === cartItemId);
    }
    return items.some(item => item.id === itemId && !item.cartItemId);
  };

  const value = {
    cartItems: cartState.items || [], // เพิ่ม cartItems เพื่อ compatibility
    cartState,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
    getItemQuantity,
    isInCart,
    isOpen: false, // เพิ่มเพื่อ compatibility
    setIsOpen: () => {}, // เพิ่มเพื่อ compatibility
    toggleCart: () => {} // เพิ่มเพื่อ compatibility
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}