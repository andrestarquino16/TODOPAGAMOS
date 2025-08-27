'use client';

import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Box,
  Chip,
} from '@mui/material';
import {
  Dashboard,
  Receipt,
  AccountBalance,
  Business,
  People,
  Settings,
  Assessment,
  Assignment,
  MonetizationOn,
} from '@mui/icons-material';
import { useAuth } from '@/lib/contexts/AuthContext';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  currentView: string;
  onViewChange: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ open, onClose, currentView, onViewChange }) => {
  const { currentUser } = useAuth();

  // Only show sidebar for treasury and management
  if (!currentUser || !['tesoreria', 'gerencia'].includes(currentUser.role)) {
    return null;
  }

  const getMenuItems = () => {
    const baseItems = [
      { id: 'dashboard', label: 'Panel Principal', icon: <Dashboard />, roles: ['ejecutor', 'contabilidad', 'tesoreria', 'gerencia'] },
    ];

    const roleSpecificItems = {
      tesoreria: [
        { id: 'suppliers', label: 'Proveedores', icon: <Business />, roles: ['tesoreria'] },
      ],
      gerencia: [
        { id: 'unassigned-accounts', label: 'Por Asignar', icon: <Assignment />, roles: ['gerencia'] },
        { id: 'budget-management', label: 'Gestión Presupuestal', icon: <MonetizationOn />, roles: ['gerencia'] },
        { id: 'user-management', label: 'Ejecutores de Gasto', icon: <People />, roles: ['gerencia'] },
        { id: 'reports', label: 'Reportes', icon: <Assessment />, roles: ['gerencia'] },
      ],
    };

    const userRoleItems = roleSpecificItems[currentUser?.role as keyof typeof roleSpecificItems] || [];
    return [...baseItems, ...userRoleItems];
  };

  const menuItems = getMenuItems();

  const handleItemClick = (itemId: string) => {
    onViewChange(itemId);
    onClose();
  };

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: 280,
          boxSizing: 'border-box',
          backgroundColor: 'background.paper',
          borderRight: '1px solid',
          borderColor: 'divider',
        },
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" fontWeight="bold" color="primary.main">
          Navegación
        </Typography>
        <Chip 
          label={currentUser?.role?.toUpperCase()} 
          color="primary" 
          size="small" 
          sx={{ mt: 1 }}
        />
      </Box>
      <Divider />
      
      <List sx={{ flexGrow: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.id} disablePadding>
            <ListItemButton
              selected={currentView === item.id}
              onClick={() => handleItemClick(item.id)}
              sx={{
                '&.Mui-selected': {
                  backgroundColor: 'primary.50',
                  borderRight: '3px solid',
                  borderRightColor: 'primary.main',
                  '& .MuiListItemIcon-root': {
                    color: 'primary.main',
                  },
                  '& .MuiListItemText-primary': {
                    fontWeight: 'bold',
                    color: 'primary.main',
                  },
                },
              }}
            >
              <ListItemIcon>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;