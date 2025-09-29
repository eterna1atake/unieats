import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";
import { useCart } from "../../context/CartContext";
import { dataStore, ORDER_STATUS } from "../../dataStore";
import { 
  ArrowLeft, 
  QrCode, 
  Upload, 
  Camera, 
  CheckCircle, 
  Clock,
  User,
  MapPin,
  Store,
  CreditCard,
  X,
  Phone,
  Edit
} from "lucide-react";

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartState, clearCart, getTotalItems, getTotalPrice } = useCart();
  
  const [paymentMethod, setPaymentMethod] = useState('transfer');
  const [slipImage, setSlipImage] = useState(null);
  const [uploadingSlip, setUploadingSlip] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!cartState.items || cartState.items.length === 0) {
      navigate('/customer/cart');
      return;
    }
    // Pre-fill user data
    setDeliveryAddress(user.address || '');
    setPhoneNumber(user.phone || '');
  }, [user, cartState.items, navigate]);

  // Get restaurant info (assuming single restaurant order)
  const firstItem = cartState.items[0];
  const restaurantInfo = {
    id: firstItem?.restaurantId || 'rest1',
    name: firstItem?.restaurantName || 'ร้านอาหาร',
    qrCode: `https://promptpay.io/0991234567/${getTotalPrice() + 25}`, // Mock QR Code
    account: '099-123-4567',
    accountName: 'ร้าน ' + (firstItem?.restaurantName || 'อาหาร')
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadingSlip(true);
      const reader = new FileReader();
      reader.onload = (event) => {
        setSlipImage(event.target.result);
        setUploadingSlip(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePlaceOrder = async () => {
    if (paymentMethod === 'transfer' && !slipImage) {
      alert('กรุณาอัปโหลดสลิปการโอนเงิน');
      return;
    }
    if (!deliveryAddress.trim() || !phoneNumber.trim()) {
      alert('กรุณากรอกที่อยู่และเบอร์โทรศัพท์');
      return;
    }

    setIsProcessing(true);

    try {
      // Create order object
      const newOrder = {
        id: `ORDER-${Date.now()}`,
        orderNumber: `ORD${Date.now().toString().slice(-6)}`,
        customerId: user.id,
        customerName: user.name,
        customerEmail: user.email,
        customerPhone: phoneNumber,
        customerAddress: deliveryAddress,
        restaurantId: restaurantInfo.id,
        restaurantName: restaurantInfo.name,
        items: cartState.items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          total: item.totalPrice || (item.price * item.quantity),
          spicyLevel: item.spicyLevel,
          extras: item.extras || [],
          specialNote: item.specialNote
        })),
        subtotal: getTotalPrice(),
        deliveryFee: 25,
        totalAmount: getTotalPrice() + 25,
        paymentMethod: paymentMethod,
        slipImage: slipImage,
        specialInstructions: specialInstructions,
        status: paymentMethod === 'transfer' ? ORDER_STATUS.PENDING : ORDER_STATUS.PENDING,
        paymentStatus: paymentMethod === 'transfer' ? 'pending_verification' : 'cash_on_delivery',
        createdAt: new Date().toISOString(),
        estimatedDeliveryTime: new Date(Date.now() + 35 * 60000).toISOString() // 35 นาที
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create order using dataStore
      const createdOrder = dataStore.createOrder(newOrder);
      
      setOrderDetails(createdOrder);
      setOrderPlaced(true);
      clearCart(); // Clear cart after successful order

    } catch (error) {
      console.error('Error placing order:', error);
      alert('เกิดข้อผิดพลาดในการสั่งซื้อ กรุณาลองใหม่');
    } finally {
      setIsProcessing(false);
    }
  };

  if (orderPlaced && orderDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-2">สั่งซื้อสำเร็จ!</h2>
            <p className="text-gray-600 mb-6">
              {paymentMethod === 'transfer' 
                ? 'รอร้านยืนยันการชำระเงิน' 
                : 'ออเดอร์ของคุณได้รับการยืนยันแล้ว'
              }
            </p>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600">หมายเลขออเดอร์</p>
              <p className="font-bold text-lg">{orderDetails.orderNumber}</p>
            </div>
            
            <div className="space-y-3 mb-6 text-left">
              <div className="flex justify-between">
                <span>ร้าน:</span>
                <span className="font-medium">{orderDetails.restaurantName}</span>
              </div>
              <div className="flex justify-between">
                <span>ยอดรวม:</span>
                <span className="font-bold text-green-600">฿{orderDetails.totalAmount}</span>
              </div>
              <div className="flex justify-between">
                <span>สถานะ:</span>
                <span className="text-yellow-600">
                  {paymentMethod === 'transfer' ? 'รอยืนยันการชำระเงิน' : 'รอร้านรับออเดอร์'}
                </span>
              </div>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={() => navigate('/customer/orders')}
                className="w-full bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition-colors"
              >
                ติดตามออเดอร์
              </button>
              <button
                onClick={() => navigate('/customer/restaurants')}
                className="w-full border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              >
                สั่งอาหารเพิ่ม
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/customer/cart')}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold">ชำระเงิน</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Payment Form */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Delivery Information */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="font-bold text-lg mb-4 flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-green-600" />
                <span>ข้อมูลการจัดส่ง</span>
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ชื่อผู้รับ
                  </label>
                  <input
                    type="text"
                    value={user?.name || ''}
                    disabled
                    className="w-full px-4 py-3 border rounded-lg bg-gray-50 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    เบอร์โทรศัพท์
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="กรอกเบอร์โทรศัพท์"
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ที่อยู่จัดส่ง
                  </label>
                  <textarea
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="กรอกที่อยู่จัดส่งที่ชัดเจน"
                    rows="3"
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    หมายเหตุเพิ่มเติม
                  </label>
                  <textarea
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="หมายเหตุสำหรับการจัดส่ง เช่น สีบ้าน จุดสังเกต"
                    rows="2"
                    className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="font-bold text-lg mb-4 flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-green-600" />
                <span>วิธีการชำระเงิน</span>
              </h3>
              
              <div className="space-y-3">
                <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="payment"
                    value="transfer"
                    checked={paymentMethod === "transfer"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-green-600"
                  />
                  <span>โอนเงิน / PromptPay</span>
                </label>
                
                <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="payment"
                    value="cash"
                    checked={paymentMethod === "cash"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-green-600"
                  />
                  <span>เงินสด (ชำระเมื่อได้รับของ)</span>
                </label>
              </div>
            </div>

            {/* QR Code และอัปโหลดสลิป */}
            {paymentMethod === 'transfer' && (
              <div className="bg-white rounded-2xl shadow-sm border p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center space-x-2">
                  <QrCode className="w-5 h-5 text-green-600" />
                  <span>สแกน QR Code เพื่อโอนเงิน</span>
                </h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  {/* QR Code */}
                  <div className="text-center">
                    <div className="bg-white border-2 border-gray-200 rounded-lg p-4 inline-block">
                      <img 
                        src={restaurantInfo.qrCode}
                        alt="QR Code สำหรับชำระเงิน"
                        className="w-48 h-48 mx-auto"
                      />
                    </div>
                    <div className="mt-4 text-sm text-gray-600">
                      <p><strong>ร้าน:</strong> {restaurantInfo.name}</p>
                      <p><strong>ยอดโอน:</strong> <span className="font-bold text-green-600">฿{getTotalPrice() + 25}</span></p>
                      <p><strong>เลขบัญชี:</strong> {restaurantInfo.account}</p>
                      <p><strong>ชื่อบัญชี:</strong> {restaurantInfo.accountName}</p>
                    </div>
                  </div>

                  {/* อัปโหลดสลิป */}
                  <div>
                    <h4 className="font-medium mb-3">อัปโหลดสลิปการโอนเงิน</h4>
                    
                    {!slipImage ? (
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 mb-3">
                          เลือกรูปสลิปการโอนเงิน
                        </p>
                        <label className="block">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileUpload}
                            className="hidden"
                            disabled={uploadingSlip}
                          />
                          <span className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg cursor-pointer inline-flex items-center space-x-2">
                            <Camera className="w-4 h-4" />
                            <span>เลือกไฟล์</span>
                          </span>
                        </label>
                        {uploadingSlip && (
                          <div className="mt-2">
                            <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="border rounded-lg p-2">
                          <img 
                            src={slipImage} 
                            alt="สลิปการโอนเงิน" 
                            className="w-full h-48 object-contain"
                          />
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setSlipImage(null)}
                            className="text-red-600 hover:text-red-700 text-sm"
                          >
                            ลบรูป
                          </button>
                          <label className="text-green-600 hover:text-green-700 text-sm cursor-pointer">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleFileUpload}
                              className="hidden"
                            />
                            เปลี่ยนรูป
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">ขั้นตอนการชำระเงิน:</h4>
                  <ol className="text-sm text-blue-700 space-y-1">
                    <li>1. สแกน QR Code ด้วยแอปธนาคาร</li>
                    <li>2. โอนเงินจำนวน ฿{getTotalPrice() + 25}</li>
                    <li>3. ถ่ายรูปสลิปและอัปโหลด</li>
                    <li>4. รอร้านยืนยันการชำระเงิน</li>
                  </ol>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border p-6 sticky top-24">
              <h3 className="font-bold text-lg mb-4">สรุปคำสั่งซื้อ</h3>
              
              {/* Restaurant */}
              <div className="flex items-center space-x-3 mb-4 pb-4 border-b">
                <Store className="w-5 h-5 text-green-600" />
                <span className="font-medium">{restaurantInfo.name}</span>
              </div>

              {/* Items */}
              <div className="space-y-2 mb-4">
                {cartState.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <div>
                      <span>{item.name} x{item.quantity}</span>
                      {item.spicyLevel && (
                        <div className="text-gray-500 text-xs">🌶️ {item.spicyLevel}</div>
                      )}
                      {item.extras && item.extras.length > 0 && (
                        <div className="text-gray-500 text-xs">
                          + {item.extras.map(e => e.label).join(', ')}
                        </div>
                      )}
                      {item.specialNote && (
                        <div className="text-gray-500 text-xs">
                          หมายเหตุ: {item.specialNote}
                        </div>
                      )}
                    </div>
                    <span>฿{item.totalPrice || (item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between">
                  <span>รวมเมนู ({getTotalItems()} รายการ)</span>
                  <span>฿{getTotalPrice()}</span>
                </div>
                <div className="flex justify-between">
                  <span>ค่าจัดส่ง</span>
                  <span>฿25</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-bold text-lg">
                    <span>รวมทั้งหมด</span>
                    <span className="text-green-600">฿{getTotalPrice() + 25}</span>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div className="bg-green-50 p-4 rounded-lg mb-4">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-green-600" />
                  <span className="text-green-700 font-medium">{user?.name}</span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={isProcessing || (paymentMethod === 'transfer' && !slipImage)}
                className="w-full bg-green-600 text-white py-4 rounded-xl font-bold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>กำลังดำเนินการ...</span>
                  </>
                ) : (
                  <span>ยืนยันคำสั่งซื้อ</span>
                )}
              </button>

              {paymentMethod === 'transfer' && !slipImage && (
                <p className="text-red-600 text-sm mt-2 text-center">
                  กรุณาอัปโหลดสลิปการโอนเงิน
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;