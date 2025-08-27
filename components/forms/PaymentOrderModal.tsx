'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Divider,
  Alert,
  TextField,
} from '@mui/material';
import { PayableAccount } from '@/types/models';
import { mockSuppliers, mockExpenseAreas } from '@/lib/mockData';
import { GetApp, Send } from '@mui/icons-material';

interface PaymentOrderModalProps {
  open: boolean;
  onClose: () => void;
  accounts: PayableAccount[];
  onConfirm: () => void;
}

const PaymentOrderModal: React.FC<PaymentOrderModalProps> = ({
  open,
  onClose,
  accounts,
  onConfirm,
}) => {
  const [comments, setComments] = useState('');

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

  const totalAmount = accounts.reduce((sum, acc) => sum + acc.amount, 0);
  const urgentCount = accounts.filter(acc => acc.priority === 'Urgente').length;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5" fontWeight="bold">
            Crear Orden de Pago
          </Typography>
          <Chip 
            label={`${accounts.length} Facturas`} 
            color="primary" 
          />
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Box mb={3}>
          <Alert severity="info" sx={{ mb: 2 }}>
            Esta orden será enviada a contabilidad para revisión y posterior procesamiento por tesorería.
          </Alert>
          
          {urgentCount > 0 && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              ⚠️ Esta orden contiene {urgentCount} facturas marcadas como urgentes
            </Alert>
          )}

          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" fontWeight="bold">
              Resumen de la Orden
            </Typography>
            <Typography variant="h5" fontWeight="bold" color="primary.main">
              {formatCurrency(totalAmount)}
            </Typography>
          </Box>
        </Box>

        <TableContainer component={Paper} sx={{ mb: 3, maxHeight: 400 }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell><strong>Factura</strong></TableCell>
                <TableCell><strong>Proveedor</strong></TableCell>
                <TableCell><strong>Área</strong></TableCell>
                <TableCell><strong>Monto</strong></TableCell>
                <TableCell><strong>Vencimiento</strong></TableCell>
                <TableCell><strong>Prioridad</strong></TableCell>
                <TableCell><strong>Tipo</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {accounts.map((account) => (
                <TableRow key={account.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {account.invoiceNumber}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {getSupplierName(account.supplierId)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {getAreaName(account.expenseAreaId)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {formatCurrency(account.amount)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(account.dueDate).toLocaleDateString('es-CO')}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={account.priority}
                      color={
                        account.priority === 'Urgente' ? 'error' :
                        account.priority === 'Importante' ? 'warning' : 'default'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {account.type}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TextField
          fullWidth
          multiline
          rows={3}
          label="Comentarios adicionales (opcional)"
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Agregar observaciones sobre esta orden de pago..."
        />
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} size="large">
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          startIcon={<Send />}
          size="large"
          sx={{ backgroundColor: 'primary.main', px: 4 }}
        >
          Crear Orden de Pago
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentOrderModal;