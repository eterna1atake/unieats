// src/components/restaurant/OrderSummaryCard.jsx
import React from 'react';

const OrderSummaryCard = ({ title, count, color, icon, onClick, isActive = false }) => {
  return (
    <div 
      className={`bg-white rounded-lg p-4 border cursor-pointer transition-all hover:shadow-md ${
        isActive ? 'ring-2 ring-blue-500 border-blue-500' : 'hover:border-gray-300'
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`text-2xl font-bold ${color}`}>{count}</p>
          <p className="text-xs text-gray-500 mt-1">
            {count > 0 ? 'ต้องดำเนินการ' : 'ไม่มีรายการ'}
          </p>
        </div>
        <div className={`${color} opacity-60`}>
          {icon}
        </div>
      </div>
      
      {/* Progress Bar */}
      {count > 0 && (
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div 
              className={`h-1 rounded-full ${color.replace('text-', 'bg-').replace('-600', '-500')}`}
              style={{ width: `${Math.min(100, (count / 10) * 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderSummaryCard;