'use client';

import React, { useState } from 'react';
import { Box } from '@mui/material';
import Header from './Header';
import Sidebar from './Sidebar';
import DashboardPage from '@/app/dashboard/page';
import SuppliersView from '@/components/views/SuppliersView';
import BudgetManagementView from '@/components/views/BudgetManagementView';
import AreaManagementView from '@/components/views/AreaManagementView';
import UserManagementView from '@/components/views/UserManagementView';
import UnassignedAccountsView from '@/components/views/UnassignedAccountsView';
import ReportsView from '@/components/views/ReportsView';

const MainLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');

  const handleMenuClick = () => {
    setSidebarOpen(true);
  };

  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  const handleViewChange = (view: string) => {
    setCurrentView(view);
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
      case 'my-accounts':
      case 'create-invoice':
      case 'budgets':
      case 'pending-accounts':
      case 'payment-orders':
        return <DashboardPage />;
      case 'suppliers':
        return <SuppliersView />;
      case 'unassigned-accounts':
        return <UnassignedAccountsView />;
      case 'budget-management':
        return <BudgetManagementView />;
      case 'area-management':
        return <AreaManagementView />;
      case 'user-management':
        return <UserManagementView />;
      case 'reports':
        return <ReportsView />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header onMenuClick={handleMenuClick} />
      <Sidebar
        open={sidebarOpen}
        onClose={handleSidebarClose}
        currentView={currentView}
        onViewChange={handleViewChange}
      />
      <Box component="main" sx={{ flexGrow: 1 }}>
        {renderCurrentView()}
      </Box>
    </Box>
  );
};

export default MainLayout;