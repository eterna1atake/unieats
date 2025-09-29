// services/authService.js
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from '../firebase';

class AuthService {

  // สมัครสมาชิกร้านค้า
  async registerRestaurant(credentials) {
    try {
      const { username, password } = credentials;
      
      if (!username.endsWith('.shop')) {
        return { success: false, error: 'ชื่อผู้ใช้ต้องลงท้ายด้วย .shop' };
      }

      const email = `${username}@test.com`;
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const restaurantData = {
        uid: user.uid,
        username: username,
        email: email,
        restaurantName: username.replace('.shop', ''),
        type: 'restaurant',
        status: 'active',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp()
      };

      await setDoc(doc(db, 'restaurants', user.uid), restaurantData);

      return { 
        success: true, 
        user: {
          uid: user.uid,
          username,
          restaurantName: username.replace('.shop', ''),
          type: 'restaurant'
        }
      };
    } catch (error) {
      console.error('Register restaurant error:', error);
      if (error.code === 'auth/email-already-in-use') {
        return { success: false, error: 'ชื่อผู้ใช้นี้ถูกใช้แล้ว กรุณาเลือก "เข้าสู่ระบบ"' };
      }
      return { 
        success: false, 
        error: this.getErrorMessage(error.code) 
      };
    }
  }

  // เข้าสู่ระบบร้านค้า
  async loginRestaurant(credentials) {
    try {
      const { username, password } = credentials;
      
      if (!username.endsWith('.shop')) {
        return { success: false, error: 'ชื่อผู้ใช้ต้องลงท้ายด้วย .shop' };
      }

      const email = `${username}@test.com`;
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const restaurantDoc = await getDoc(doc(db, 'restaurants', user.uid));
      let restaurantData;

      if (restaurantDoc.exists()) {
        restaurantData = restaurantDoc.data();
        
        await setDoc(doc(db, 'restaurants', user.uid), {
          ...restaurantData,
          lastLoginAt: serverTimestamp()
        });
      } else {
        restaurantData = {
          uid: user.uid,
          username: username,
          email: email,
          restaurantName: username.replace('.shop', ''),
          type: 'restaurant',
          status: 'active',
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp()
        };
        await setDoc(doc(db, 'restaurants', user.uid), restaurantData);
      }

      return { 
        success: true, 
        user: {
          uid: user.uid,
          username: restaurantData.username,
          restaurantName: restaurantData.restaurantName,
          type: 'restaurant'
        }
      };
    } catch (error) {
      console.error('Login restaurant error:', error);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        return { success: false, error: 'ไม่พบบัญชีนี้ กรุณาเลือก "สมัครสมาชิก"' };
      }
      return { 
        success: false, 
        error: this.getErrorMessage(error.code) 
      };
    }
  }

  // สมัครสมาชิกไรเดอร์
  async registerRider(credentials) {
    try {
      const { username, password } = credentials;
      
      if (!username.endsWith('.rider')) {
        return { success: false, error: 'ชื่อผู้ใช้ต้องลงท้ายด้วย .rider' };
      }

      const email = `${username}@test.com`;
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const riderData = {
        uid: user.uid,
        username: username,
        email: email,
        fullName: username.replace('.rider', ''),
        type: 'rider',
        status: 'available',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp()
      };

      await setDoc(doc(db, 'riders', user.uid), riderData);

      return { 
        success: true, 
        user: {
          uid: user.uid,
          username,
          fullName: username.replace('.rider', ''),
          type: 'rider'
        }
      };
    } catch (error) {
      console.error('Register rider error:', error);
      if (error.code === 'auth/email-already-in-use') {
        return { success: false, error: 'ชื่อผู้ใช้นี้ถูกใช้แล้ว กรุณาเลือก "เข้าสู่ระบบ"' };
      }
      return { 
        success: false, 
        error: this.getErrorMessage(error.code) 
      };
    }
  }

  // เข้าสู่ระบบไรเดอร์
  async loginRider(credentials) {
    try {
      const { username, password } = credentials;
      
      if (!username.endsWith('.rider')) {
        return { success: false, error: 'ชื่อผู้ใช้ต้องลงท้ายด้วย .rider' };
      }

      const email = `${username}@test.com`;
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const riderDoc = await getDoc(doc(db, 'riders', user.uid));
      let riderData;

      if (riderDoc.exists()) {
        riderData = riderDoc.data();
        
        await setDoc(doc(db, 'riders', user.uid), {
          ...riderData,
          lastLoginAt: serverTimestamp()
        });
      } else {
        riderData = {
          uid: user.uid,
          username: username,
          email: email,
          fullName: username.replace('.rider', ''),
          type: 'rider',
          status: 'available',
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp()
        };
        await setDoc(doc(db, 'riders', user.uid), riderData);
      }

      return { 
        success: true, 
        user: {
          uid: user.uid,
          username: riderData.username,
          fullName: riderData.fullName,
          type: 'rider'
        }
      };
    } catch (error) {
      console.error('Login rider error:', error);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        return { success: false, error: 'ไม่พบบัญชีนี้ กรุณาเลือก "สมัครสมาชิก"' };
      }
      return { 
        success: false, 
        error: this.getErrorMessage(error.code) 
      };
    }
  }

  // สมัครสมาชิกลูกค้า
  async registerCustomer(customerData) {
    try {
      const { email, password, name, phone, address } = customerData;

      if (!email || !password || !name) {
        return { success: false, error: 'กรุณากรอกอีเมล รหัสผ่าน และชื่อ' };
      }

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const customerInfo = {
        uid: user.uid,
        email: email,
        name: name,
        phone: phone || '',
        address: address || '',
        type: 'customer',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp()
      };

      await setDoc(doc(db, 'customers', user.uid), customerInfo);

      return { 
        success: true, 
        user: customerInfo
      };
    } catch (error) {
      console.error('Register customer error:', error);
      if (error.code === 'auth/email-already-in-use') {
        return { success: false, error: 'อีเมลนี้ถูกใช้แล้ว กรุณาเลือก "เข้าสู่ระบบ"' };
      }
      return { 
        success: false, 
        error: this.getErrorMessage(error.code) 
      };
    }
  }

  // เข้าสู่ระบบลูกค้า
  async loginCustomer(customerData) {
    try {
      const { email, password, name, phone, address } = customerData;

      if (!email || !password) {
        return { success: false, error: 'กรุณากรอกอีเมลและรหัสผ่าน' };
      }

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const customerDoc = await getDoc(doc(db, 'customers', user.uid));
      let customerInfo;

      if (customerDoc.exists()) {
        customerInfo = customerDoc.data();
        
        // อัพเดทข้อมูลใหม่ (ถ้ามี)
        const updatedInfo = {
          ...customerInfo,
          ...(name && { name }),
          ...(phone && { phone }),
          ...(address && { address }),
          lastLoginAt: serverTimestamp()
        };
        
        await setDoc(doc(db, 'customers', user.uid), updatedInfo);
        customerInfo = updatedInfo;
      } else {
        // สร้างข้อมูลพื้นฐานถ้าไม่มี
        customerInfo = {
          uid: user.uid,
          email: email,
          name: name || '',
          phone: phone || '',
          address: address || '',
          type: 'customer',
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp()
        };
        await setDoc(doc(db, 'customers', user.uid), customerInfo);
      }

      return { 
        success: true, 
        user: customerInfo
      };
    } catch (error) {
      console.error('Login customer error:', error);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        return { success: false, error: 'ไม่พบบัญชีนี้ กรุณาเลือก "สมัครสมาชิก"' };
      }
      return { 
        success: false, 
        error: this.getErrorMessage(error.code) 
      };
    }
  }

  // ออกจากระบบ
  async logout() {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: 'เกิดข้อผิดพลาดในการออกจากระบบ' };
    }
  }

  // ตรวจสอบสถานะการเข้าสู่ระบบ
  onAuthStateChange(callback) {
    return onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userData = await this.getUserData(user.uid);
        callback(userData);
      } else {
        callback(null);
      }
    });
  }

  // ดึงข้อมูลผู้ใช้
  async getUserData(uid) {
    try {
      const collections = ['restaurants', 'riders', 'customers'];
      
      for (const collection of collections) {
        try {
          const userDoc = await getDoc(doc(db, collection, uid));
          if (userDoc.exists()) {
            return {
              uid,
              ...userDoc.data()
            };
          }
        } catch (error) {
          console.error(`Error getting user from ${collection}:`, error);
        }
      }
      
      return null;
    } catch (error) {
      console.error('Get user data error:', error);
      return null;
    }
  }

  // แปลง error code
  getErrorMessage(errorCode) {
    const errorMessages = {
      'auth/user-not-found': 'ไม่พบผู้ใช้นี้ในระบบ',
      'auth/wrong-password': 'รหัสผ่านไม่ถูกต้อง',
      'auth/email-already-in-use': 'อีเมลนี้ถูกใช้งานแล้ว',
      'auth/weak-password': 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร',
      'auth/invalid-email': 'รูปแบบอีเมลไม่ถูกต้อง',
      'auth/invalid-credential': 'ข้อมูลการเข้าสู่ระบบไม่ถูกต้อง',
      'auth/too-many-requests': 'มีการพยายามเข้าสู่ระบบมากเกินไป'
    };

    return errorMessages[errorCode] || 'เกิดข้อผิดพลาดไม่ทราบสาเหตุ';
  }
}

export const authService = new AuthService();