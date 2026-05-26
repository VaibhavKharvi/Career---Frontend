import React from 'react';
import AdminSidebar from './AdminSidebar';

const AdminLayout = ({ children }) => {
  return (
    <div className="admin-container">
      <AdminSidebar />
      <div className="admin-main">
        <div className="admin-page">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
