'use client';

import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Button,
  Box,
  Divider,
  ListItemIcon,
  ListItemText,
  Avatar,
} from '@mui/material';
import {
  Notifications,
  AccountCircle,
  ExitToApp,
  Circle,
  CheckCircle,
  Business,
  Menu as MenuIcon,
} from '@mui/icons-material';
import { useAuth } from '@/lib/contexts/AuthContext';
import { useData } from '@/lib/contexts/DataContext';
import { mockUsers } from '@/lib/mockData';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { currentUser, login, logout } = useAuth();
  const { notifications, markNotificationAsRead } = useData();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState<null | HTMLElement>(null);

  const userNotifications = notifications.filter(n => n.userId === currentUser?.id);
  const unreadCount = userNotifications.filter(n => !n.read).length;

  // Only show menu button for treasury and management
  const showMenuButton = currentUser && ['tesoreria', 'gerencia'].includes(currentUser.role);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleNotificationMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setNotificationAnchorEl(null);
  };

  const handleNotificationClick = (notificationId: string) => {
    markNotificationAsRead(notificationId);
  };

  const handleRoleChange = (userId: string) => {
    login(userId);
    handleMenuClose();
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'ejecutor': return 'Ejecutor de Gasto';
      case 'contabilidad': return 'Contabilidad';
      case 'tesoreria': return 'Tesorería';
      case 'gerencia': return 'Gerencia';
      default: return role;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'error': return '🚨';
      case 'warning': return '⚠️';
      case 'success': return '✅';
      default: return 'ℹ️';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'Ahora';
    if (hours < 24) return `Hace ${hours}h`;
    return `Hace ${Math.floor(hours / 24)}d`;
  };

  return (
    <>
      <AppBar 
        position="static" 
        sx={{ 
          backgroundColor: 'white', 
          color: 'text.primary', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderBottom: '1px solid #e0e0e0'
        }}
      >
        <Toolbar>
          {showMenuButton && (
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={onMenuClick}
              edge="start"
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Business sx={{ mr: 2, color: 'primary.main' }} />
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              flexGrow: 1, 
              color: 'primary.main', 
              fontWeight: 'bold',
              fontSize: '1.1rem'
            }}
          >
            Sistema de Gestión de Órdenes de Pago
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton
              size="large"
              color="inherit"
              onClick={handleNotificationMenuOpen}
            >
              <Badge badgeContent={unreadCount} color="error">
                <Notifications />
              </Badge>
            </IconButton>

            <Button
              onClick={handleProfileMenuOpen}
              startIcon={<Avatar sx={{ width: 32, height: 32, backgroundColor: 'primary.main' }}>
                {currentUser?.name.charAt(0)}
              </Avatar>}
              sx={{ 
                textTransform: 'none', 
                color: 'text.primary',
                '&:hover': { backgroundColor: 'grey.100' }
              }}
            >
              <Box textAlign="left">
                <Typography variant="body2" fontWeight="bold">
                  {currentUser?.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {getRoleDisplayName(currentUser?.role || '')}
                </Typography>
              </Box>
            </Button>
          </Box>

          {/* Notification Menu */}
          <Menu
            anchorEl={notificationAnchorEl}
            open={Boolean(notificationAnchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              sx: { width: 380, maxHeight: 500 }
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" fontWeight="bold">Notificaciones</Typography>
              {unreadCount > 0 && (
                <Typography variant="caption" color="primary.main">
                  {unreadCount} nuevas
                </Typography>
              )}
            </Box>
            <Divider />
            
            {userNotifications.length === 0 ? (
              <MenuItem>
                <Typography color="text.secondary">No hay notificaciones</Typography>
              </MenuItem>
            ) : (
              userNotifications.slice(0, 10).map((notification) => (
                <MenuItem
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification.id)}
                  sx={{ 
                    backgroundColor: notification.read ? 'transparent' : 'action.hover',
                    '&:hover': { backgroundColor: 'action.selected' },
                    py: 2,
                    borderLeft: notification.read ? 'none' : '3px solid',
                    borderLeftColor: 'primary.main'
                  }}
                >
                  <ListItemIcon>
                    <Typography fontSize="1.2rem">
                      {getNotificationIcon(notification.type)}
                    </Typography>
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                        <Typography 
                          variant="body2" 
                          fontWeight={notification.read ? 'normal' : 'bold'}
                          sx={{ maxWidth: 250 }}
                        >
                          {notification.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatTimeAgo(notification.createdAt)}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        {notification.message}
                      </Typography>
                    }
                  />
                </MenuItem>
              ))
            )}
            
            {userNotifications.length > 10 && (
              <MenuItem sx={{ justifyContent: 'center' }}>
                <Typography variant="caption" color="primary.main">
                  Ver todas las notificaciones
                </Typography>
              </MenuItem>
            )}
          </Menu>

          {/* Profile Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              sx: { width: 300 }
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <Box sx={{ p: 2 }}>
              <Typography variant="subtitle1" fontWeight="bold">Cambiar Rol</Typography>
              <Typography variant="caption" color="text.secondary">
                (Funcionalidad de demostración)
              </Typography>
            </Box>
            <Divider />
            {mockUsers.map((user) => (
              <MenuItem
                key={user.id}
                onClick={() => handleRoleChange(user.id)}
                selected={currentUser?.id === user.id}
                sx={{
                  backgroundColor: currentUser?.id === user.id ? 'primary.50' : 'transparent',
                }}
              >
                <ListItemIcon>
                  <Avatar sx={{ 
                    width: 32, 
                    height: 32, 
                    backgroundColor: currentUser?.id === user.id ? 'primary.main' : 'grey.400'
                  }}>
                    {user.name.charAt(0)}
                  </Avatar>
                </ListItemIcon>
                <ListItemText
                  primary={user.name}
                  secondary={getRoleDisplayName(user.role)}
                />
                {currentUser?.id === user.id && (
                  <CheckCircle color="primary" fontSize="small" />
                )}
              </MenuItem>
            ))}
            <Divider />
            <MenuItem onClick={logout}>
              <ListItemIcon>
                <ExitToApp />
              </ListItemIcon>
              <ListItemText>Cerrar Sesión</ListItemText>
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
    </>
  );
};

export default Header;