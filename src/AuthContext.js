// src/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from './services/authServices';
import { ensureRestaurantDoc } from './services/firebaseServices';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ตรวจสอบสถานะการเข้าสู่ระบบแบบ realtime
    const unsubscribe = authService.onAuthStateChange(async (userData) => {
      try {
        if (userData) {
          setUser(userData);
          setUserType(userData.type);

          // ✅ สำคัญ: ถ้าเป็น "ร้านค้า" ให้สร้าง/อัปเดตเอกสารร้าน id = uid
          if (userData.type === 'restaurant' && userData.uid) {
            await ensureRestaurantDoc(userData.uid, {
              email: userData.email || '',
              username: userData.username || '',
              restaurantName: userData.restaurantName || '',
            });
          }

          // เก็บลง localStorage
          localStorage.setItem('userType', userData.type);
          localStorage.setItem('userId', userData.uid);
          localStorage.setItem('userData', JSON.stringify(userData));
        } else {
          setUser(null);
          setUserType(null);
          localStorage.removeItem('userType');
          localStorage.removeItem('userId');
          localStorage.removeItem('userData');
        }
      } catch (e) {
        console.error('Auth state error:', e);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // ===== action ต่างๆ คงเดิม =====
  const registerRestaurant = async (credentials) => {
    try {
      const result = await authService.registerRestaurant(credentials);
      if (result?.success && result?.data?.uid) {
        await ensureRestaurantDoc(result.data.uid, {
          email: result.data.email || '',
          username: result.data.username || credentials?.username || '',
          restaurantName: result.data.restaurantName || credentials?.restaurantName || '',
        });
      }
      return result;
    } catch (error) {
      return { success: false, error: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' };
    }
  };

  const loginRestaurant = async (credentials) => {
    try {
      const result = await authService.loginRestaurant(credentials);
      if (result?.success && result?.data?.uid) {
        await ensureRestaurantDoc(result.data.uid, {
          email: result.data.email || '',
          username: result.data.username || credentials?.username || '',
          restaurantName: result.data.restaurantName || '',
        });
      }
      return result;
    } catch (error) {
      return { success: false, error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' };
    }
  };

  const registerRider = async (credentials) => {
    try {
      const result = await authService.registerRider(credentials);
      return result;
    } catch (error) {
      return { success: false, error: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' };
    }
  };

  const loginRider = async (credentials) => {
    try {
      const result = await authService.loginRider(credentials);
      return result;
    } catch (error) {
      return { success: false, error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' };
    }
  };

  const registerCustomer = async (customerData) => {
    try {
      const result = await authService.registerCustomer(customerData);
      return result;
    } catch (error) {
      return { success: false, error: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' };
    }
  };

  const loginCustomer = async (customerData) => {
    try {
      const result = await authService.loginCustomer(customerData);
      return result;
    } catch (error) {
      return { success: false, error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' };
    }
  };

  const logout = async () => {
    try {
      const result = await authService.logout();
      return result;
    } catch (error) {
      return { success: false, error: 'เกิดข้อผิดพลาดในการออกจากระบบ' };
    }
  };

  const isAuthenticated = () => user !== null && userType !== null;
  const getCurrentUser = () => user;
  const getUserType = () => userType;

  const value = {
    user,
    userType,
    loading,
    registerRestaurant,
    loginRestaurant,
    registerRider,
    loginRider,
    registerCustomer,
    loginCustomer,
    logout,
    isAuthenticated,
    getCurrentUser,
    getUserType,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
