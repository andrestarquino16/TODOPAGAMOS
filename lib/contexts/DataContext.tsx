'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { PayableAccount, Notification } from '@/types/models';
import { mockPayableAccounts, mockNotifications } from '@/lib/mockData';

interface DataContextType {
  accounts: PayableAccount[];
  notifications: Notification[];
  updateAccountStatus: (accountId: string, status: PayableAccount['status']) => void;
  updateAccountPriority: (accountId: string, priority: PayableAccount['priority']) => void;
  addAccount: (account: Omit<PayableAccount, 'id'>) => void;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  markNotificationAsRead: (notificationId: string) => void;
  uploadPaymentReceipt: (accountId: string, receiptUrl: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData debe ser usado dentro de un DataProvider');
  }
  return context;
};

interface DataProviderProps {
  children: ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const [accounts, setAccounts] = useState<PayableAccount[]>(mockPayableAccounts);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);

  const updateAccountStatus = (accountId: string, status: PayableAccount['status']) => {
    setAccounts(prev => prev.map(acc => 
      acc.id === accountId ? { ...acc, status } : acc
    ));
  };

  const updateAccountPriority = (accountId: string, priority: PayableAccount['priority']) => {
    setAccounts(prev => prev.map(acc => 
      acc.id === accountId ? { ...acc, priority } : acc
    ));
  };

  const addAccount = (accountData: Omit<PayableAccount, 'id'>) => {
    const newAccount: PayableAccount = {
      ...accountData,
      id: `acc-${Date.now()}`,
    };
    setAccounts(prev => [...prev, newAccount]);
  };

  const addNotification = (notificationData: Omit<Notification, 'id'>) => {
    const newNotification: Notification = {
      ...notificationData,
      id: `not-${Date.now()}`,
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => prev.map(not => 
      not.id === notificationId ? { ...not, read: true } : not
    ));
  };

  const uploadPaymentReceipt = (accountId: string, receiptUrl: string) => {
    setAccounts(prev => prev.map(acc => 
      acc.id === accountId ? { ...acc, paymentReceiptUrl: receiptUrl, status: 'descargado' as const } : acc
    ));
  };

  return (
    <DataContext.Provider value={{
      accounts,
      notifications,
      updateAccountStatus,
      updateAccountPriority,
      addAccount,
      addNotification,
      markNotificationAsRead,
      uploadPaymentReceipt,
    }}>
      {children}
    </DataContext.Provider>
  );
};