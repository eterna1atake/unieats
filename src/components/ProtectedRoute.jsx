import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const ProtectedRoute = ({ children, userType }) => {
  const { user, userType: currentUserType, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  // ถ้าไม่มีการ login หรือ userType ไม่ตรง
  if (!user || currentUserType !== userType) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;