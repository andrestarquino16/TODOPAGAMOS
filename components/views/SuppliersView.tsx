'use client';

import React, { useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  InputAdornment,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Search, AccountBalance, CreditCard, Business } from '@mui/icons-material';
import { mockSuppliers } from '@/lib/mockData';
import { Supplier } from '@/types/models';

const SuppliersView: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const filteredSuppliers = mockSuppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(searchText.toLowerCase()) ||
    supplier.nit.includes(searchText) ||
    supplier.contactEmail.toLowerCase().includes(searchText.toLowerCase())
  );

  const totalCredit = mockSuppliers.reduce((sum, supplier) => sum + supplier.creditInFavorOfCompany, 0);
  const suppliersWithCredit = mockSuppliers.filter(s => s.creditInFavorOfCompany > 0);

  const handleViewDetails = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setDetailsOpen(true);
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" color="primary.main" gutterBottom>
          Gestión de Proveedores
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Consulta de créditos y saldos a favor de la empresa
        </Typography>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'primary.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Total Proveedores
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="primary.main">
                    {mockSuppliers.length}
                  </Typography>
                </Box>
                <Business color="primary" sx={{ fontSize: 40 }} />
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
                    Con Crédito a Favor
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="success.main">
                    {suppliersWithCredit.length}
                  </Typography>
                </Box>
                <CreditCard color="success" sx={{ fontSize: 40 }} />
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
                    Total Crédito Disponible
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="info.main">
                    {formatCurrency(totalCredit)}
                  </Typography>
                </Box>
                <AccountBalance color="info" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alert for High Credit */}
      {totalCredit > 10000000 && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" fontWeight="bold">
            Alto Crédito Disponible
          </Typography>
          La empresa tiene {formatCurrency(totalCredit)} en créditos disponibles con proveedores. 
          Considere utilizar estos créditos antes de realizar nuevos pagos.
        </Alert>
      )}

      {/* Search */}
      <Box mb={3}>
        <TextField
          fullWidth
          placeholder="Buscar por nombre, NIT o email..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{ maxWidth: 400 }}
        />
      </Box>

      {/* Suppliers Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Lista de Proveedores
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Proveedor</strong></TableCell>
                  <TableCell><strong>NIT</strong></TableCell>
                  <TableCell><strong>Email</strong></TableCell>
                  <TableCell><strong>Banco</strong></TableCell>
                  <TableCell><strong>Tipo Cuenta</strong></TableCell>
                  <TableCell align="right"><strong>Crédito a Favor</strong></TableCell>
                  <TableCell align="center"><strong>Estado</strong></TableCell>
                  <TableCell align="center"><strong>Acciones</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSuppliers.map((supplier) => (
                  <TableRow key={supplier.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {supplier.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {supplier.nit}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {supplier.contactEmail}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {supplier.bankInformation.bank}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={supplier.bankInformation.accountType.toUpperCase()}
                        size="small"
                        color={supplier.bankInformation.accountType === 'corriente' ? 'primary' : 'secondary'}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography 
                        variant="body2" 
                        fontWeight="bold"
                        color={supplier.creditInFavorOfCompany > 0 ? 'success.main' : 'text.secondary'}
                      >
                        {formatCurrency(supplier.creditInFavorOfCompany)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={supplier.creditInFavorOfCompany > 0 ? 'Con Crédito' : 'Sin Crédito'}
                        color={supplier.creditInFavorOfCompany > 0 ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleViewDetails(supplier)}
                      >
                        Ver Detalles
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Supplier Details Modal */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Detalles del Proveedor
        </DialogTitle>
        <DialogContent>
          {selectedSupplier && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" fontWeight="bold" color="primary.main">
                  {selectedSupplier.name}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  NIT
                </Typography>
                <Typography variant="body1">
                  {selectedSupplier.nit}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Email de Contacto
                </Typography>
                <Typography variant="body1">
                  {selectedSupplier.contactEmail}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Banco
                </Typography>
                <Typography variant="body1">
                  {selectedSupplier.bankInformation.bank}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Tipo de Cuenta
                </Typography>
                <Typography variant="body1">
                  {selectedSupplier.bankInformation.accountType.charAt(0).toUpperCase() + 
                   selectedSupplier.bankInformation.accountType.slice(1)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Número de Cuenta
                </Typography>
                <Typography variant="body1">
                  {selectedSupplier.bankInformation.accountNumber}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Crédito a Favor de la Empresa
                </Typography>
                <Typography 
                  variant="h6" 
                  fontWeight="bold"
                  color={selectedSupplier.creditInFavorOfCompany > 0 ? 'success.main' : 'text.secondary'}
                >
                  {formatCurrency(selectedSupplier.creditInFavorOfCompany)}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default SuppliersView;