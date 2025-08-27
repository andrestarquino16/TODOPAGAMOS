'use client';

import React, { useState, useMemo } from 'react';
import { 
  Box, 
  Container, 
  Grid, 
  Fab, 
  Chip,
  Typography,
  Card,
  CardContent,
  Alert,
  Button,
} from '@mui/material';
import { Add, GetApp, CloudUpload } from '@mui/icons-material';
import { useAuth } from '@/lib/contexts/AuthContext';
import { useData } from '@/lib/contexts/DataContext';
import DashboardStats from '@/components/dashboard/DashboardStats';
import BudgetWidget from '@/components/dashboard/BudgetWidget';
import AccountsDataGrid from '@/components/dashboard/AccountsDataGrid';
import CreateAccountModal from '@/components/forms/CreateAccountModal';
import { mockExpenseAreas } from '@/lib/mockData';

const DashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { accounts, addNotification, uploadPaymentReceipt, updateAccountStatus } = useData();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Filter accounts based on role - memoized to prevent infinite re-renders
  const filteredAccounts = useMemo(() => {
    switch (currentUser?.role) {
      case 'ejecutor':
        return accounts.filter(acc => 
          acc.assignedExecutiveId === currentUser.id && 
          ['por_pagar', 'procesando', 'pagado', 'rechazado'].includes(acc.status)
        );
      case 'contabilidad':
        return accounts.filter(acc => acc.status === 'por_causar');
      case 'tesoreria':
        return accounts.filter(acc => ['procesando', 'descargado', 'pagado', 'rechazado'].includes(acc.status));
      case 'gerencia':
        return accounts;
      default:
        return [];
    }
  }, [accounts, currentUser?.role, currentUser?.id]);

  const handleCreatePaymentOrder = (accountIds: string[]) => {
    // Simulate payment order creation
    const selectedAccounts = accounts.filter(acc => accountIds.includes(acc.id));
    const totalAmount = selectedAccounts.reduce((sum, acc) => sum + acc.amount, 0);
    
    // Update accounts status to 'procesando' so treasury can see them
    selectedAccounts.forEach(acc => {
      updateAccountStatus(acc.id, 'procesando');
    });
    
    // Add notification
    addNotification({
      userId: currentUser?.id || '',
      title: 'Orden de pago creada',
      message: `Orden por ${new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(totalAmount)} enviada a contabilidad`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    
    // Add notification for treasury
    addNotification({
      userId: '3', // Treasury user ID
      title: 'Nueva orden de pago',
      message: `Orden de pago por ${new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(totalAmount)} lista para procesar`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
  };

  const handleUploadReceipt = (accountId: string) => {
    // Simulate receipt upload
    const receiptUrl = `/comprobantes/comprobante-${accountId}.pdf`;
    uploadPaymentReceipt(accountId, receiptUrl);
    
    addNotification({
      userId: currentUser?.id || '',
      title: 'Comprobante subido',
      message: 'Comprobante de pago procesado correctamente',
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
  };

  const handleApproveAccounts = (accountIds: string[]) => {
    // This is handled in the AccountsDataGrid component
    console.log('Accounts approved:', accountIds);
  };

  const getRoleDescription = () => {
    switch (currentUser?.role) {
      case 'ejecutor':
        return {
          title: 'Ejecutor de Gasto',
          description: 'Gestiona las cuentas por pagar asignadas y crea órdenes de pago'
        };
      case 'contabilidad':
        return {
          title: 'Contabilidad',
          description: 'Procesa y causa las facturas pendientes en el sistema'
        };
      case 'tesoreria':
        return {
          title: 'Tesorería',
          description: 'Gestiona los pagos y descarga de órdenes de pago'
        };
      case 'gerencia':
        return {
          title: 'Gerencia',
          description: 'Supervisa todo el proceso y aprueba gastos especiales'
        };
      default:
        return { title: 'Usuario', description: '' };
    }
  };

  const roleInfo = getRoleDescription();

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header Section */}
      <Box mb={4}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Box>
            <Typography variant="h4" fontWeight="bold" color="primary.main">
              {roleInfo.title}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              {roleInfo.description}
            </Typography>
          </Box>
          <Chip 
            label={`${filteredAccounts.length} Cuentas`} 
            color="primary" 
            variant="outlined"
          />
        </Box>
      </Box>

      {/* Statistics Section */}
      <Box mb={4}>
        <DashboardStats />
      </Box>

      {/* Budget Widgets - Only for roles with area access */}
      {(currentUser?.role === 'ejecutor' || currentUser?.role === 'gerencia') && (
        <Box mb={4}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Presupuesto por Área
          </Typography>
          <Grid container spacing={3}>
            {mockExpenseAreas
              .filter(area => 
                currentUser?.role === 'gerencia' || 
                currentUser?.areaIds?.includes(area.id)
              )
              .map((area) => (
                <Grid item xs={12} sm={6} md={3} key={area.id}>
                  <BudgetWidget area={area} />
                </Grid>
              ))
            }
          </Grid>
        </Box>
      )}

      {/* Special Alerts for Management */}
      {currentUser?.role === 'gerencia' && (
        <Box mb={4}>
          <Alert 
            severity="info" 
            action={
              <Button color="inherit" size="small">
                Ver Detalles
              </Button>
            }
          >
            Hay {accounts.filter(acc => acc.status === 'requiere_aprobacion').length} facturas esperando aprobación gerencial
          </Alert>
        </Box>
      )}

      {/* Main Data Grid */}
      <Box mb={4}>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          {currentUser?.role === 'contabilidad' && 'Facturas por Causar'}
          {currentUser?.role === 'tesoreria' && 'Órdenes de Pago'}
          {currentUser?.role === 'ejecutor' && 'Mis Cuentas por Pagar'}
          {currentUser?.role === 'gerencia' && 'Todas las Cuentas por Pagar'}
        </Typography>
        <AccountsDataGrid
          accounts={filteredAccounts}
          onCreatePaymentOrder={handleCreatePaymentOrder}
          onUploadReceipt={handleUploadReceipt}
          onApproveAccounts={handleApproveAccounts}
        />
      </Box>

      {/* Treasury specific quick actions */}
      {currentUser?.role === 'tesoreria' && (
        <Box mb={4}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Acciones Rápidas
                  </Typography>
                  <Box display="flex" gap={2}>
                    <Button
                      variant="contained"
                      startIcon={<GetApp />}
                      color="primary"
                      onClick={() => {
                        // Simulate mass download
                        addNotification({
                          userId: currentUser.id,
                          title: 'Descarga masiva iniciada',
                          message: 'Se están procesando las órdenes de pago seleccionadas',
                          type: 'info',
                          read: false,
                          createdAt: new Date().toISOString(),
                        });
                      }}
                    >
                      Descarga Masiva
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<CloudUpload />}
                      onClick={() => {
                        // Simulate batch receipt upload
                        addNotification({
                          userId: currentUser.id,
                          title: 'Carga masiva de comprobantes',
                          message: 'Se han procesado los comprobantes de pago',
                          type: 'success',
                          read: false,
                          createdAt: new Date().toISOString(),
                        });
                      }}
                    >
                      Subir Comprobantes
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Floating Action Button for Executors */}
      {currentUser?.role === 'ejecutor' && (
        <Fab
          color="secondary"
          aria-label="add"
          onClick={() => setCreateModalOpen(true)}
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            backgroundColor: 'secondary.main',
            '&:hover': {
              backgroundColor: 'secondary.dark',
              transform: 'scale(1.1)',
            },
            transition: 'all 0.2s',
          }}
        >
          <Add />
        </Fab>
      )}

      {/* Create Account Modal */}
      <CreateAccountModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </Container>
  );
};

export default DashboardPage;