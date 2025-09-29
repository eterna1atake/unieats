import React from 'react';

const LoadingPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-700">กำลังโหลด...</h2>
        <p className="text-gray-500 mt-2">กรุณารอสักครู่</p>
      </div>
    </div>
  );
};

export default LoadingPage;