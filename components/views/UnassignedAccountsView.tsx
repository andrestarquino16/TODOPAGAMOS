'use client';

import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  Checkbox,
  Toolbar,
} from '@mui/material';
import { Assignment, Person, CheckCircle } from '@mui/icons-material';
import { useData } from '@/lib/contexts/DataContext';
import { useAuth } from '@/lib/contexts/AuthContext';
import { mockSuppliers, mockExpenseAreas, mockUsers } from '@/lib/mockData';
import { PayableAccount } from '@/types/models';

const UnassignedAccountsView: React.FC = () => {
  const { accounts, updateAccountStatus, addNotification } = useData();
  const { currentUser } = useAuth();
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [selectedExecutor, setSelectedExecutor] = useState('');

  // Filter accounts with "por asignar" status
  const unassignedAccounts = accounts.filter(acc => acc.status === 'por_asignar');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getSupplierName = (supplierId: string) => {
    return mockSuppliers.find(s => s.id === supplierId)?.name || 'Desconocido';
  };

  const getAreaName = (areaId: string) => {
    return mockExpenseAreas.find(a => a.id === areaId)?.name || 'Desconocido';
  };

  const getExecutorName = (executorId: string) => {
    return mockUsers.find(u => u.id === executorId)?.name || 'Desconocido';
  };

  const executors = mockUsers.filter(u => u.role === 'ejecutor');

  const handleSelectAccount = (accountId: string) => {
    setSelectedAccounts(prev => 
      prev.includes(accountId) 
        ? prev.filter(id => id !== accountId)
        : [...prev, accountId]
    );
  };

  const handleSelectAll = () => {
    if (selectedAccounts.length === unassignedAccounts.length) {
      setSelectedAccounts([]);
    } else {
      setSelectedAccounts(unassignedAccounts.map(acc => acc.id));
    }
  };

  const handleAssignAccounts = () => {
    if (selectedAccounts.length > 0 && selectedExecutor) {
      // Update accounts status and assign executor
      selectedAccounts.forEach(accountId => {
        const account = accounts.find(acc => acc.id === accountId);
        if (account) {
          // Update the account with new executor and status
          const updatedAccount = {
            ...account,
            assignedExecutiveId: selectedExecutor,
            status: 'por_pagar' as const
          };
          
          updateAccountStatus(accountId, 'por_pagar');
        }
      });

      // Add notification to assigned executor
      addNotification({
        userId: selectedExecutor,
        title: 'Nuevas cuentas asignadas',
        message: `Se te han asignado ${selectedAccounts.length} cuentas por pagar`,
        type: 'info',
        read: false,
        createdAt: new Date().toISOString(),
      });

      // Add notification to management
      addNotification({
        userId: currentUser?.id || '',
        title: 'Cuentas asignadas exitosamente',
        message: `${selectedAccounts.length} cuentas asignadas a ${getExecutorName(selectedExecutor)}`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString(),
      });

      setSelectedAccounts([]);
      setSelectedExecutor('');
      setAssignModalOpen(false);
    }
  };

  const totalAmount = unassignedAccounts.reduce((sum, acc) => sum + acc.amount, 0);

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" color="primary.main" gutterBottom>
          Cuentas por Asignar
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Cuentas provenientes de sistemas externos que requieren asignación a ejecutores
        </Typography>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'warning.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Cuentas Pendientes
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="warning.main">
                    {unassignedAccounts.length}
                  </Typography>
                </Box>
                <Assignment color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'info.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Monto Total
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="info.main">
                    {formatCurrency(totalAmount)}
                  </Typography>
                </Box>
                <CheckCircle color="info" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'success.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Ejecutores Disponibles
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="success.main">
                    {executors.length}
                  </Typography>
                </Box>
                <Person color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alert */}
      {unassignedAccounts.length > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" fontWeight="bold">
            Cuentas Pendientes de Asignación
          </Typography>
          Hay {unassignedAccounts.length} cuentas que requieren ser asignadas a ejecutores de gasto 
          para continuar con el flujo de aprobación.
        </Alert>
      )}

      {/* Selection Toolbar */}
      {selectedAccounts.length > 0 && (
        <Toolbar sx={{ backgroundColor: 'primary.light', color: 'primary.contrastText', mb: 2, borderRadius: 1 }}>
          <Typography variant="subtitle1" component="div" sx={{ flex: '1 1 100%' }}>
            {selectedAccounts.length} cuenta(s) seleccionada(s)
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<Person />}
            onClick={() => setAssignModalOpen(true)}
          >
            Asignar Ejecutor
          </Button>
        </Toolbar>
      )}

      {/* Accounts Table */}
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6" fontWeight="bold">
              Lista de Cuentas por Asignar
            </Typography>
            {unassignedAccounts.length > 0 && (
              <Button
                variant="outlined"
                onClick={handleSelectAll}
                size="small"
              >
                {selectedAccounts.length === unassignedAccounts.length ? 'Deseleccionar Todo' : 'Seleccionar Todo'}
              </Button>
            )}
          </Box>

          {unassignedAccounts.length === 0 ? (
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="text.secondary">
                No hay cuentas pendientes de asignación
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Todas las cuentas han sido asignadas a ejecutores
              </Typography>
            </Box>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        indeterminate={selectedAccounts.length > 0 && selectedAccounts.length < unassignedAccounts.length}
                        checked={unassignedAccounts.length > 0 && selectedAccounts.length === unassignedAccounts.length}
                        onChange={handleSelectAll}
                      />
                    </TableCell>
                    <TableCell><strong>Fecha Generación</strong></TableCell>
                    <TableCell><strong>Proveedor</strong></TableCell>
                    <TableCell><strong>ID Factura</strong></TableCell>
                    <TableCell align="right"><strong>Monto</strong></TableCell>
                    <TableCell><strong>Área de Gasto</strong></TableCell>
                    <TableCell><strong>Fecha Vencimiento</strong></TableCell>
                    <TableCell><strong>Tipo</strong></TableCell>
                    <TableCell><strong>Descripción</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {unassignedAccounts.map((account) => (
                    <TableRow 
                      key={account.id} 
                      hover
                      selected={selectedAccounts.includes(account.id)}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedAccounts.includes(account.id)}
                          onChange={() => handleSelectAccount(account.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(account.generationDate).toLocaleDateString('es-CO')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {getSupplierName(account.supplierId)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold" color="primary.main">
                          {account.invoiceNumber}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="bold">
                          {formatCurrency(account.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={getAreaName(account.expenseAreaId)} 
                          size="small" 
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(account.dueDate).toLocaleDateString('es-CO')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={account.type}
                          color={
                            account.type === 'Anticipo' ? 'warning' :
                            account.type === 'Recarga' ? 'info' : 'default'
                          }
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ maxWidth: 200 }}>
                          {account.description.length > 50 
                            ? `${account.description.substring(0, 50)}...` 
                            : account.description
                          }
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Assignment Modal */}
      <Dialog open={assignModalOpen} onClose={() => setAssignModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Asignar Ejecutor de Gasto
        </DialogTitle>
        <DialogContent>
          <Box mb={3}>
            <Typography variant="body1" gutterBottom>
              Selecciona el ejecutor que se encargará de gestionar las {selectedAccounts.length} cuentas seleccionadas.
            </Typography>
          </Box>

          <FormControl fullWidth>
            <InputLabel>Ejecutor de Gasto</InputLabel>
            <Select
              value={selectedExecutor}
              label="Ejecutor de Gasto"
              onChange={(e) => setSelectedExecutor(e.target.value)}
            >
              {executors.map((executor) => (
                <MenuItem key={executor.id} value={executor.id}>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {executor.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {executor.email}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box mt={2}>
            <Typography variant="caption" color="text.secondary">
              Las cuentas cambiarán de estado "Por Asignar" a "Por Pagar" y serán visibles 
              para el ejecutor seleccionado.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignModalOpen(false)}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={handleAssignAccounts}
            disabled={!selectedExecutor}
            startIcon={<CheckCircle />}
          >
            Asignar Cuentas
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UnassignedAccountsView;