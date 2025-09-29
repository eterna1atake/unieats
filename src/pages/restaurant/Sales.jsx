import React, { useState, useEffect } from "react";
import { dataStore, ORDER_STATUS } from "../../dataStore";
import { 
  Calendar, 
  DollarSign, 
  ShoppingBag, 
  TrendingUp,
  TrendingDown,
  Package,
  Users,
  Clock,
  Download,
  Filter
} from "lucide-react"; //firebase

const Sales = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPeriod, setSelectedPeriod] = useState('day');
  const [salesData, setSalesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    loadSalesData();
  }, [selectedDate, selectedPeriod]);

  const loadSalesData = () => {
    setLoading(true);
    try {
      const allOrders = dataStore.getOrders();
      
      let filteredOrders;
      const targetDate = new Date(selectedDate);
      
      if (selectedPeriod === 'day') {
        filteredOrders = allOrders.filter(order => {
          const orderDate = new Date(order.createdAt);
          return orderDate.toDateString() === targetDate.toDateString();
        });
      } else if (selectedPeriod === 'week') {
        const weekStart = new Date(targetDate);
        weekStart.setDate(targetDate.getDate() - targetDate.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        
        filteredOrders = allOrders.filter(order => {
          const orderDate = new Date(order.createdAt);
          return orderDate >= weekStart && orderDate <= weekEnd;
        });
      } else if (selectedPeriod === 'month') {
        filteredOrders = allOrders.filter(order => {
          const orderDate = new Date(order.createdAt);
          return orderDate.getMonth() === targetDate.getMonth() && 
                 orderDate.getFullYear() === targetDate.getFullYear();
        });
      }

      // Calculate statistics
      const completedOrders = filteredOrders.filter(order => 
        order.status === ORDER_STATUS.COMPLETED
      );
      
      const totalRevenue = completedOrders.reduce((sum, order) => 
        sum + (order.totalAmount || 0), 0
      );
      
      const averageOrderValue = completedOrders.length > 0 
        ? totalRevenue / completedOrders.length 
        : 0;

      // Calculate growth (compare with previous period)
      let previousPeriodRevenue = 0;
      let previousPeriodOrders = 0;
      
      if (selectedPeriod === 'day') {
        const previousDay = new Date(targetDate);
        previousDay.setDate(previousDay.getDate() - 1);
        const prevOrders = allOrders.filter(order => {
          const orderDate = new Date(order.createdAt);
          return orderDate.toDateString() === previousDay.toDateString() && 
                 order.status === ORDER_STATUS.COMPLETED;
        });
        previousPeriodRevenue = prevOrders.reduce((sum, order) => sum + order.totalAmount, 0);
        previousPeriodOrders = prevOrders.length;
      }

      const revenueGrowth = previousPeriodRevenue > 0 
        ? ((totalRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100 
        : 0;
      
      const orderGrowth = previousPeriodOrders > 0 
        ? ((completedOrders.length - previousPeriodOrders) / previousPeriodOrders) * 100 
        : 0;

      // Top selling items
      const itemSales = {};
      completedOrders.forEach(order => {
        order.items.forEach(item => {
          if (itemSales[item.name]) {
            itemSales[item.name].quantity += item.quantity;
            itemSales[item.name].revenue += item.total;
          } else {
            itemSales[item.name] = {
              name: item.name,
              quantity: item.quantity,
              revenue: item.total
            };
          }
        });
      });

      const topItems = Object.values(itemSales)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

      setSalesData({
        totalOrders: filteredOrders.length,
        completedOrders: completedOrders.length,
        totalRevenue,
        averageOrderValue,
        revenueGrowth,
        orderGrowth,
        topItems
      });
      
      setOrders(filteredOrders);
      
    } catch (error) {
      console.error('Error loading sales data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return `฿${amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('th-TH', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const StatCard = ({ title, value, icon: Icon, color, change, changeType }) => (
    <div className="bg-white rounded-2xl p-6 shadow-sm border hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center space-x-1 ${
            change >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span className="text-sm font-medium">{Math.abs(change).toFixed(1)}%</span>
          </div>
        )}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        {changeType && (
          <p className="text-sm text-gray-500 mt-1">เทียบกับ{changeType}ที่แล้ว</p>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
          <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">รายงานยอดขาย</h1>
          <p className="text-gray-600">ติดตามยอดขายและประสิทธิภาพการดำเนินงาน</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="day">รายวัน</option>
            <option value="week">รายสัปดาห์</option>
            <option value="month">รายเดือน</option>
          </select>
          
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          
          <button className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
            <Download className="w-4 h-4" />
            <span>ส่งออก</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="ออเดอร์ทั้งหมด"
          value={salesData?.totalOrders || 0}
          icon={Package}
          color="gradient-blue"
          change={salesData?.orderGrowth}
          changeType={selectedPeriod === 'day' ? 'วัน' : selectedPeriod === 'week' ? 'สัปดาห์' : 'เดือน'}
        />
        
        <StatCard
          title="ออเดอร์สำเร็จ"
          value={salesData?.completedOrders || 0}
          icon={ShoppingBag}
          color="gradient-green"
        />
        
        <StatCard
          title="รายรับรวม"
          value={formatCurrency(salesData?.totalRevenue || 0)}
          icon={DollarSign}
          color="gradient-purple"
          change={salesData?.revenueGrowth}
          changeType={selectedPeriod === 'day' ? 'วัน' : selectedPeriod === 'week' ? 'สัปดาห์' : 'เดือน'}
        />
        
        <StatCard
          title="ค่าเฉลี่ยต่อออเดอร์"
          value={formatCurrency(salesData?.averageOrderValue || 0)}
          icon={TrendingUp}
          color="gradient-orange"
        />
      </div>

      {/* Charts & Analytics */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Top Selling Items */}
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6">เมนูขายดี</h3>
          
          {salesData?.topItems?.length > 0 ? (
            <div className="space-y-4">
              {salesData.topItems.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                      index === 0 ? 'bg-yellow-500' :
                      index === 1 ? 'bg-gray-400' :
                      index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-sm text-gray-600">ขายได้ {item.quantity} จาน</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{formatCurrency(item.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">ไม่มีข้อมูลการขาย</p>
            </div>
          )}
        </div>

        {/* Order Status Distribution */}
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6">สถานะออเดอร์</h3>
          
          <div className="space-y-4">
            {[
              { status: 'completed', label: 'เสร็จสิ้น', color: 'bg-green-500' },
              { status: 'delivering', label: 'กำลังส่ง', color: 'bg-blue-500' },
              { status: 'cooking', label: 'กำลังทำ', color: 'bg-orange-500' },
              { status: 'pending', label: 'รอยืนยัน', color: 'bg-yellow-500' },
            ].map(({ status, label, color }) => {
              const count = orders.filter(order => order.status === status).length;
              const percentage = orders.length > 0 ? (count / orders.length) * 100 : 0;
              
              return (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded ${color}`}></div>
                    <span className="text-gray-700">{label}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">{count} ออเดอร์</span>
                    <span className="text-sm font-bold text-gray-800">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-bold text-gray-800">รายละเอียดออเดอร์</h3>
        </div>
        
        <div className="overflow-x-auto">
          {orders.length === 0 ? (
            <div className="p-12 text-center">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-bold text-gray-800 mb-2">ไม่มีออเดอร์</h4>
              <p className="text-gray-600">ไม่พบออเดอร์ในช่วงเวลาที่เลือก</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ออเดอร์
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ลูกค้า
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    เวลา
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    สถานะ
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ยอดรวม
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.slice(0, 20).map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{order.orderNumber}</div>
                      <div className="text-sm text-gray-500">
                        {order.items.length} รายการ
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{order.customerName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        order.status === ORDER_STATUS.COMPLETED ? 'bg-green-100 text-green-800' :
                        order.status === ORDER_STATUS.DELIVERING ? 'bg-blue-100 text-blue-800' :
                        order.status === ORDER_STATUS.COOKING ? 'bg-orange-100 text-orange-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.status === ORDER_STATUS.COMPLETED ? 'เสร็จสิ้น' :
                         order.status === ORDER_STATUS.DELIVERING ? 'กำลังส่ง' :
                         order.status === ORDER_STATUS.COOKING ? 'กำลังทำ' :
                         'รอยืนยัน'
                        }
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-900">
                      {formatCurrency(order.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        {orders.length > 20 && (
          <div className="p-6 border-t text-center">
            <p className="text-gray-500">แสดง 20 ออเดอร์แรก จากทั้งหมด {orders.length} ออเดอร์</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sales;