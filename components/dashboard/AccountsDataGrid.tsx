'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  TablePagination,
  Checkbox,
  Button,
  Toolbar,
  Tooltip,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import { Search, GetApp, CloudUpload, Send, Visibility, FilterList, CheckCircle, Cancel } from '@mui/icons-material';
import { Warning } from '@mui/icons-material';
import { PayableAccount } from '@/types/models';
import { mockSuppliers, mockExpenseAreas, mockUsers } from '@/lib/mockData';
import { useAuth } from '@/lib/contexts/AuthContext';
import { useData } from '@/lib/contexts/DataContext';
import { InvoicePriority } from '@/types/models';
import PaymentOrderModal from '@/components/forms/PaymentOrderModal';
import ReceiptUploadModal from '@/components/forms/ReceiptUploadModal';

interface AccountsDataGridProps {
  accounts: PayableAccount[];
  onCreatePaymentOrder?: (accountIds: string[]) => void;
  onUploadReceipt?: (accountId: string) => void;
  onCausarFacturas?: (accountIds: string[]) => void;
  onApproveAccounts?: (accountIds: string[]) => void;
}

const AccountsDataGrid: React.FC<AccountsDataGridProps> = ({
  accounts,
  onCreatePaymentOrder,
  onUploadReceipt,
  onCausarFacturas,
  onApproveAccounts,
}) => {
  const { currentUser } = useAuth();
  const { updateAccountStatus, addNotification } = useData();
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [selected, setSelected] = useState<string[]>([]);
  const [paymentOrderModalOpen, setPaymentOrderModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [selectedAccountForReceipt, setSelectedAccountForReceipt] = useState<PayableAccount | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedAccountForDetails, setSelectedAccountForDetails] = useState<PayableAccount | null>(null);
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [areaFilter, setAreaFilter] = useState('');

  const handleRejectAccount = (accountId: string) => {
    updateAccountStatus(accountId, 'rechazado');
    setDetailsModalOpen(false);
    setSelectedAccountForDetails(null);
  };

  const handleEscalateAccount = (accountId: string) => {
    updateAccountStatus(accountId, 'requiere_aprobacion');
    setDetailsModalOpen(false);
    setSelectedAccountForDetails(null);
  };

  const handleApproveAccounts = () => {
    if (selected.length > 0 && onApproveAccounts) {
      // Update status to procesando
      selected.forEach(accountId => {
        updateAccountStatus(accountId, 'procesando');
      });
      
      // Add notification to treasury
      addNotification({
        userId: '3', // Treasury user ID
        title: 'Cuentas aprobadas por gerencia',
        message: `${selected.length} cuentas han sido aprobadas y están listas para procesamiento`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString(),
      });
      
      // Add notification to management
      addNotification({
        userId: currentUser?.id || '',
        title: 'Aprobación completada',
        message: `${selected.length} cuentas aprobadas y enviadas a tesorería`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString(),
      });
      
      onApproveAccounts(selected);
      setSelected([]);
    }
  };

  const handleDownloadPaymentOrder = (accountId: string) => {
    updateAccountStatus(accountId, 'descargado');
    // Simulate file download
    console.log('Downloading payment order for account:', accountId);
  };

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'por_asignar': return 'secondary';
      case 'por_causar': return 'default';
      case 'por_pagar': return 'primary';
      case 'procesando': return 'warning';
      case 'descargado': return 'info';
      case 'requiere_aprobacion': return 'secondary';
      case 'pagado': return 'success';
      case 'rechazado': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Urgente': return 'error';
      case 'Importante': return 'warning';
      case 'Pendiente': return 'default';
      default: return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'por_asignar': return 'Por Asignar';
      case 'por_causar': return 'Por Causar';
      case 'por_pagar': return 'Por Pagar';
      case 'procesando': return 'Procesando';
      case 'descargado': return 'Descargado';
      case 'requiere_aprobacion': return 'Req. Aprobación';
      case 'pagado': return 'Pagado';
      case 'rechazado': return 'Rechazado';
      default: return status;
    }
  };

  // Filter accounts based on search and column filters
  const filteredAccounts = useMemo(() => {
    let filtered = accounts;
    
    // Apply search filter
    if (searchText) {
      filtered = filtered.filter(acc => 
        acc.invoiceNumber.toLowerCase().includes(searchText.toLowerCase()) ||
        acc.description.toLowerCase().includes(searchText.toLowerCase()) ||
        getSupplierName(acc.supplierId).toLowerCase().includes(searchText.toLowerCase()) ||
        getAreaName(acc.expenseAreaId).toLowerCase().includes(searchText.toLowerCase())
      );
    }
    
    // Apply column filters
    if (statusFilter) {
      filtered = filtered.filter(acc => acc.status === statusFilter);
    }
    if (priorityFilter) {
      filtered = filtered.filter(acc => acc.priority === priorityFilter);
    }
    if (typeFilter) {
      filtered = filtered.filter(acc => acc.type === typeFilter);
    }
    if (supplierFilter) {
      filtered = filtered.filter(acc => acc.supplierId === supplierFilter);
    }
    if (areaFilter) {
      filtered = filtered.filter(acc => acc.expenseAreaId === areaFilter);
    }
    
    return filtered;
  }, [accounts, searchText, statusFilter, priorityFilter, typeFilter, supplierFilter, areaFilter]);

  // Paginate accounts
  const paginatedAccounts = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return filteredAccounts.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredAccounts, page, rowsPerPage]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = paginatedAccounts.map((account) => account.id);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event: React.MouseEvent<unknown>, id: string) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: string[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }
    setSelected(newSelected);
  };

  const isSelected = (id: string) => selected.indexOf(id) !== -1;

  const handleCreatePaymentOrder = () => {
    if (selected.length > 0 && onCreatePaymentOrder) {
      onCreatePaymentOrder(selected);
      setSelected([]);
    }
  };

  const handleCausarFacturas = () => {
    if (selected.length > 0 && onCausarFacturas) {
      onCausarFacturas(selected);
      setSelected([]);
    }
  };

  const handleOpenPaymentOrderModal = () => {
    setPaymentOrderModalOpen(true);
  };

  const handleUploadReceipt = (account: PayableAccount) => {
    setSelectedAccountForReceipt(account);
    setReceiptModalOpen(true);
  };

  const handleReceiptUpload = (accountId: string) => {
    if (onUploadReceipt) {
      onUploadReceipt(accountId);
    }
    setReceiptModalOpen(false);
    setSelectedAccountForReceipt(null);
  };

  const handleAreaChange = (accountId: string, areaId: string) => {
    // Handle area change logic
    console.log('Area changed for account:', accountId, 'to area:', areaId);
  };

  const handlePriorityChange = (accountId: string, priority: InvoicePriority) => {
    // Handle priority change logic
    console.log('Priority changed for account:', accountId, 'to priority:', priority);
  };

  const handleCancelRecurrence = (accountId: string) => {
    // Handle cancel recurrence logic
    console.log('Recurrence cancelled for account:', accountId);
  };

  const handleViewDetails = (account: PayableAccount) => {
    setSelectedAccountForDetails(account);
    setDetailsModalOpen(true);
  };

  const handleCausarFactura = (accountId: string) => {
    updateAccountStatus(accountId, 'por_pagar');
    setDetailsModalOpen(false);
    setSelectedAccountForDetails(null);
  };

  const clearAllFilters = () => {
    setStatusFilter('');
    setPriorityFilter('');
    setTypeFilter('');
    setSupplierFilter('');
    setAreaFilter('');
    setSearchText('');
  };

  // Clear selection when user role changes or accounts change
  useEffect(() => {
    setSelected([]);
  }, [currentUser?.role, accounts]);

  const canSelectRows = currentUser?.role === 'ejecutor' || currentUser?.role === 'contabilidad';
  const canSelectTreasuryRows = currentUser?.role === 'tesoreria';
  const canCreatePaymentOrder = currentUser?.role === 'ejecutor' && selected.length > 0;
  const canCausarFacturas = currentUser?.role === 'contabilidad' && selected.length > 0;
  const canApproveAccounts = currentUser?.role === 'gerencia' && selected.length > 0 && 
    selected.some(id => accounts.find(acc => acc.id === id)?.status === 'requiere_aprobacion');
  const canBulkDownload = currentUser?.role === 'tesoreria' && selected.length > 0;
  const canUploadReceipt = currentUser?.role === 'tesoreria';
  const canDownload = currentUser?.role === 'tesoreria';

  // Get unique values for filters
  const uniqueStatuses = [...new Set(accounts.map(acc => acc.status))];
  const uniquePriorities = [...new Set(accounts.map(acc => acc.priority))];
  const uniqueTypes = [...new Set(accounts.map(acc => acc.type))];
  const uniqueSuppliers = [...new Set(accounts.map(acc => acc.supplierId))];
  const uniqueAreas = [...new Set(accounts.map(acc => acc.expenseAreaId))];

  return (
    <Paper sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Search and Filter Bar */}
      <Box sx={{ p: 2, backgroundColor: 'grey.50' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              size="small"
              placeholder="Buscar facturas..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
              fullWidth
            />
          </Grid>
          
          <Grid item xs={6} md={1.5}>
            <FormControl size="small" fullWidth>
              <InputLabel>Estado</InputLabel>
              <Select
                value={statusFilter}
                label="Estado"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                {uniqueStatuses.map(status => (
                  <MenuItem key={status} value={status}>
                    {getStatusLabel(status)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={6} md={1.5}>
            <FormControl size="small" fullWidth>
              <InputLabel>Prioridad</InputLabel>
              <Select
                value={priorityFilter}
                label="Prioridad"
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <MenuItem value="">Todas</MenuItem>
                {uniquePriorities.map(priority => (
                  <MenuItem key={priority} value={priority}>
                    {priority}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={6} md={1.5}>
            <FormControl size="small" fullWidth>
              <InputLabel>Tipo</InputLabel>
              <Select
                value={typeFilter}
                label="Tipo"
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                {uniqueTypes.map(type => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={6} md={2}>
            <FormControl size="small" fullWidth>
              <InputLabel>Proveedor</InputLabel>
              <Select
                value={supplierFilter}
                label="Proveedor"
                onChange={(e) => setSupplierFilter(e.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                {uniqueSuppliers.map(supplierId => (
                  <MenuItem key={supplierId} value={supplierId}>
                    {getSupplierName(supplierId)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={6} md={2}>
            <FormControl size="small" fullWidth>
              <InputLabel>Área</InputLabel>
              <Select
                value={areaFilter}
                label="Área"
                onChange={(e) => setAreaFilter(e.target.value)}
              >
                <MenuItem value="">Todas</MenuItem>
                {uniqueAreas.map(areaId => (
                  <MenuItem key={areaId} value={areaId}>
                    {getAreaName(areaId)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={0.5}>
            <Button
              variant="outlined"
              size="small"
              onClick={clearAllFilters}
              startIcon={<FilterList />}
              sx={{ minWidth: 'auto', px: 1 }}
            >
              Limpiar
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Selection Toolbar */}
      {selected.length > 0 && (
        <Toolbar sx={{ backgroundColor: 'primary.light', color: 'primary.contrastText' }}>
          <Typography variant="subtitle1" component="div" sx={{ flex: '1 1 100%' }}>
            {selected.length} elemento(s) seleccionado(s)
          </Typography>
          {canCreatePaymentOrder && (
            <Button
              variant="contained"
              color="secondary"
              startIcon={<Send />}
              onClick={handleOpenPaymentOrderModal}
              sx={{ mr: 1 }}
            >
              Crear Orden de Pago
            </Button>
          )}
          {canCausarFacturas && (
            <Button
              variant="contained"
              color="success"
              startIcon={<CheckCircle />}
              onClick={handleCausarFacturas}
              sx={{ mr: 1 }}
            >
              Causar Facturas
            </Button>
          )}
          {canApproveAccounts && (
            <Button
              variant="contained"
              color="success"
              startIcon={<CheckCircle />}
              onClick={handleApproveAccounts}
              sx={{ mr: 1 }}
            >
              Aprobar Cuentas
            </Button>
          )}
          {canBulkDownload && (
            <>
              <Button
                variant="contained"
                color="info"
                startIcon={<GetApp />}
                onClick={() => {
                  selected.forEach(id => handleDownloadPaymentOrder(id));
                  setSelected([]);
                }}
                sx={{ mr: 1 }}
              >
                Descargar Órdenes
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<Cancel />}
                onClick={() => {
                  selected.forEach(id => updateAccountStatus(id, 'rechazado'));
                  setSelected([]);
                }}
                sx={{ mr: 1 }}
              >
                Rechazar
              </Button>
              <Button
                variant="contained"
                color="warning"
                startIcon={<Warning />}
                onClick={() => {
                  selected.forEach(id => updateAccountStatus(id, 'requiere_aprobacion'));
                  setSelected([]);
                }}
              >
                Escalar
              </Button>
            </>
          )}
          {canDownload && (
            <Button
              variant="contained"
              color="info"
              startIcon={<GetApp />}
              onClick={() => console.log('Bulk download:', selected)}
            >
              Descargar
            </Button>
          )}
        </Toolbar>
      )}

      {/* Table */}
      <TableContainer sx={{ flexGrow: 1 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {(canSelectRows || canSelectTreasuryRows) && (
                <TableCell padding="checkbox">
                  <Checkbox
                    color="primary"
                    indeterminate={selected.length > 0 && selected.length < paginatedAccounts.length}
                    checked={paginatedAccounts.length > 0 && selected.length === paginatedAccounts.length}
                    onChange={handleSelectAllClick}
                  />
                </TableCell>
              )}
              <TableCell>Fecha Generación</TableCell>
              <TableCell>Proveedor</TableCell>
              <TableCell>ID Factura</TableCell>
              <TableCell align="right">Monto</TableCell>
              <TableCell>Área de Gasto</TableCell>
              <TableCell>Prioridad</TableCell>
              <TableCell>Fecha Vencimiento</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Recurrente</TableCell>
              <TableCell>Tipo</TableCell>
              {(currentUser?.role === 'tesoreria' || currentUser?.role === 'gerencia') && (
                <TableCell>Solicitante</TableCell>
              )}
              {(currentUser?.role === 'tesoreria' || currentUser?.role === 'gerencia') && (
                <TableCell>Orden de Pago ID</TableCell>
              )}
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedAccounts.map((account) => {
              const isItemSelected = isSelected(account.id);
              return (
                <TableRow
                  key={account.id}
                  hover
                  selected={isItemSelected}
                  sx={{ cursor: canSelectRows ? 'pointer' : 'default' }}
                >
                  {(canSelectRows || canSelectTreasuryRows) && (
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={isItemSelected}
                        onChange={(event) => handleClick(event, account.id)}
                      />
                    </TableCell>
                  )}
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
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
                    {currentUser?.role === 'ejecutor' ? (
                      <FormControl size="small" sx={{ minWidth: 120 }}>
                        <Select
                          value={account.expenseAreaId}
                          onChange={(e) => handleAreaChange(account.id, e.target.value)}
                          displayEmpty
                        >
                          {mockExpenseAreas
                            .filter(area => 
                              currentUser?.role === 'gerencia' || 
                              currentUser?.areaIds?.includes(area.id)
                            )
                            .map((area) => (
                              <MenuItem key={area.id} value={area.id}>
                                {area.name}
                              </MenuItem>
                            ))
                          }
                        </Select>
                      </FormControl>
                    ) : (
                      <Chip 
                        label={getAreaName(account.expenseAreaId)} 
                        size="small" 
                        variant="outlined"
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    {currentUser?.role === 'ejecutor' ? (
                      <FormControl size="small" sx={{ minWidth: 100 }}>
                        <Select
                          value={account.priority}
                          onChange={(e) => handlePriorityChange(account.id, e.target.value as InvoicePriority)}
                          displayEmpty
                        >
                          <MenuItem value="Urgente">
                            <Box display="flex" alignItems="center" gap={1}>
                              <Box width={8} height={8} bgcolor="error.main" borderRadius="50%" />
                              Urgente
                            </Box>
                          </MenuItem>
                          <MenuItem value="Importante">
                            <Box display="flex" alignItems="center" gap={1}>
                              <Box width={8} height={8} bgcolor="warning.main" borderRadius="50%" />
                              Importante
                            </Box>
                          </MenuItem>
                          <MenuItem value="Pendiente">
                            <Box display="flex" alignItems="center" gap={1}>
                              <Box width={8} height={8} bgcolor="grey.400" borderRadius="50%" />
                              Pendiente
                            </Box>
                          </MenuItem>
                        </Select>
                      </FormControl>
                    ) : (
                      <Chip
                        label={account.priority}
                        color={getPriorityColor(account.priority) as any}
                        size="small"
                        icon={
                          <Box 
                            width={8} 
                            height={8} 
                            bgcolor={
                              account.priority === 'Urgente' ? 'error.main' :
                              account.priority === 'Importante' ? 'warning.main' : 'grey.400'
                            } 
                            borderRadius="50%" 
                          />
                        }
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(account.dueDate).toLocaleDateString('es-CO')}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(account.status)}
                      color={getStatusColor(account.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Chip 
                        label={account.isRecurring ? 'SÍ' : 'NO'} 
                        color={account.isRecurring ? 'success' : 'default'}
                        size="small"
                        variant="outlined"
                      />
                      {account.isRecurring && currentUser?.role === 'ejecutor' && (
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleCancelRecurrence(account.id)}
                          title="Cancelar recurrencia"
                        >
                          <Cancel fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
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
                  {(currentUser?.role === 'tesoreria' || currentUser?.role === 'gerencia') && (
                    <TableCell>
                      <Typography variant="body2">
                        {mockUsers.find(u => u.id === account.assignedExecutiveId)?.name || 'Desconocido'}
                      </Typography>
                    </TableCell>
                  )}
                  {(currentUser?.role === 'tesoreria' || currentUser?.role === 'gerencia') && (
                    <TableCell>
                      <Typography variant="body2" color="primary.main">
                        {account.paymentOrderId || '-'}
                      </Typography>
                    </TableCell>
                  )}
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                      {canDownload && account.status === 'procesando' && (
                        <Tooltip title="Descargar orden de pago">
                          <IconButton
                            size="small"
                            onClick={() => handleDownloadPaymentOrder(account.id)}
                          >
                            <GetApp />
                          </IconButton>
                        </Tooltip>
                      )}
                      {canUploadReceipt && account.status === 'descargado' && (
                        <Tooltip title="Subir comprobante">
                          <IconButton
                            size="small"
                            onClick={() => handleUploadReceipt(account)}
                          >
                            <CloudUpload />
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title="Ver detalles">
                        <IconButton
                          size="small"
                          onClick={() => handleViewDetails(account)}
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        rowsPerPageOptions={[10, 25, 50, 100]}
        component="div"
        count={filteredAccounts.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Filas por página:"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
      />

      {/* Payment Order Modal */}
      <PaymentOrderModal
        open={paymentOrderModalOpen}
        onClose={() => setPaymentOrderModalOpen(false)}
        accounts={selected.map(id => accounts.find(acc => acc.id === id)!).filter(Boolean)}
        onConfirm={handleCreatePaymentOrder}
      />

      {/* Receipt Upload Modal */}
      <ReceiptUploadModal
        open={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        account={selectedAccountForReceipt}
        onUpload={handleReceiptUpload}
      />

      {/* Account Details Modal */}
      <Dialog
        open={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Detalles de la Cuenta por Pagar
        </DialogTitle>
        <DialogContent>
          {selectedAccountForDetails && (
            <Card>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      N° Factura
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {selectedAccountForDetails.invoiceNumber}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Proveedor
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {getSupplierName(selectedAccountForDetails.supplierId)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Área de Gasto
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {getAreaName(selectedAccountForDetails.expenseAreaId)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Monto
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {formatCurrency(selectedAccountForDetails.amount)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Fecha de Vencimiento
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {new Date(selectedAccountForDetails.dueDate).toLocaleDateString('es-CO')}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Estado
                    </Typography>
                    <Chip
                      label={getStatusLabel(selectedAccountForDetails.status)}
                      color={getStatusColor(selectedAccountForDetails.status) as any}
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Prioridad
                    </Typography>
                    <Chip
                      label={selectedAccountForDetails.priority}
                      color={getPriorityColor(selectedAccountForDetails.priority) as any}
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="textSecondary">
                      Tipo
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {selectedAccountForDetails.type}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle2" color="textSecondary">
                      Descripción
                    </Typography>
                    <Typography variant="body1">
                      {selectedAccountForDetails.description}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsModalOpen(false)}>
            Cerrar
          </Button>
          {currentUser?.role === 'contabilidad' && 
           selectedAccountForDetails?.status === 'por_causar' && (
            <Button
              variant="contained"
              color="success"
              startIcon={<CheckCircle />}
              onClick={() => handleCausarFactura(selectedAccountForDetails.id)}
            >
              Causar Factura
            </Button>
          )}
          {currentUser?.role === 'tesoreria' && 
           selectedAccountForDetails?.status === 'procesando' && (
            <>
              <Button
                variant="contained"
                color="info"
                startIcon={<GetApp />}
                onClick={() => handleDownloadPaymentOrder(selectedAccountForDetails.id)}
                sx={{ mr: 1 }}
              >
                Descargar
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<Cancel />}
                onClick={() => handleRejectAccount(selectedAccountForDetails.id)}
                sx={{ mr: 1 }}
              >
                Rechazar
              </Button>
              <Button
                variant="contained"
                color="warning"
                startIcon={<Warning />}
                onClick={() => handleEscalateAccount(selectedAccountForDetails.id)}
              >
                Escalar
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default AccountsDataGrid;