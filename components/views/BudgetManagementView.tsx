'use client';

import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Chip,
  IconButton,
  Alert,
} from '@mui/material';
import { Add, Edit, TrendingUp, TrendingDown, MonetizationOn } from '@mui/icons-material';
import { mockExpenseAreas } from '@/lib/mockData';
import { ExpenseArea } from '@/types/models';

const BudgetManagementView: React.FC = () => {
  const [areas, setAreas] = useState<ExpenseArea[]>(mockExpenseAreas);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedArea, setSelectedArea] = useState<ExpenseArea | null>(null);
  const [newBudget, setNewBudget] = useState('');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleEditBudget = (area: ExpenseArea) => {
    setSelectedArea(area);
    setNewBudget(area.budget.toString());
    setEditModalOpen(true);
  };

  const handleSaveBudget = () => {
    if (selectedArea && newBudget) {
      const updatedAreas = areas.map(area =>
        area.id === selectedArea.id
          ? { ...area, budget: parseFloat(newBudget) }
          : area
      );
      setAreas(updatedAreas);
      setEditModalOpen(false);
      setSelectedArea(null);
      setNewBudget('');
    }
  };

  const getTotalBudget = () => areas.reduce((sum, area) => sum + area.budget, 0);
  const getTotalSpent = () => areas.reduce((sum, area) => sum + area.spent, 0);
  const getTotalCommitted = () => areas.reduce((sum, area) => sum + area.committed, 0);
  const getTotalAvailable = () => getTotalBudget() - getTotalSpent() - getTotalCommitted();

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 90) return 'error';
    if (utilization >= 75) return 'warning';
    return 'success';
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" color="primary.main" gutterBottom>
          Gestión Presupuestal
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Administración y seguimiento de presupuestos por área de gasto
        </Typography>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'primary.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Presupuesto Total
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" color="primary.main">
                    {formatCurrency(getTotalBudget())}
                  </Typography>
                </Box>
                <MonetizationOn color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'error.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Total Ejecutado
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" color="error.main">
                    {formatCurrency(getTotalSpent())}
                  </Typography>
                </Box>
                <TrendingDown color="error" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'warning.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Total Comprometido
                  </Typography>
                  <Typography variant="h5" fontWeight="bold" color="warning.main">
                    {formatCurrency(getTotalCommitted())}
                  </Typography>
                </Box>
                <TrendingUp color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'success.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Disponible
                  </Typography>
                  <Typography 
                    variant="h5" 
                    fontWeight="bold" 
                    color={getTotalAvailable() < 0 ? 'error.main' : 'success.main'}
                  >
                    {formatCurrency(getTotalAvailable())}
                  </Typography>
                </Box>
                <MonetizationOn color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Budget Alert */}
      {getTotalAvailable() < 0 && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" fontWeight="bold">
            ⚠️ Sobregiro Presupuestal
          </Typography>
          El presupuesto total está excedido por {formatCurrency(Math.abs(getTotalAvailable()))}. 
          Se requiere ajuste inmediato o aprobación especial.
        </Alert>
      )}

      {/* Budget Table */}
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" fontWeight="bold">
              Presupuesto por Área de Gasto
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              color="primary"
            >
              Nueva Área
            </Button>
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Área de Gasto</strong></TableCell>
                  <TableCell align="right"><strong>Presupuesto</strong></TableCell>
                  <TableCell align="right"><strong>Ejecutado</strong></TableCell>
                  <TableCell align="right"><strong>Comprometido</strong></TableCell>
                  <TableCell align="right"><strong>Disponible</strong></TableCell>
                  <TableCell align="center"><strong>Utilización</strong></TableCell>
                  <TableCell align="center"><strong>Estado</strong></TableCell>
                  <TableCell align="center"><strong>Acciones</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {areas.map((area) => {
                  const utilization = ((area.spent + area.committed) / area.budget) * 100;
                  const available = area.budget - area.spent - area.committed;
                  
                  return (
                    <TableRow key={area.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {area.name}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" fontWeight="bold">
                          {formatCurrency(area.budget)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" color="error.main">
                          {formatCurrency(area.spent)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" color="warning.main">
                          {formatCurrency(area.committed)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography 
                          variant="body2" 
                          fontWeight="bold"
                          color={available < 0 ? 'error.main' : 'success.main'}
                        >
                          {formatCurrency(available)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ minWidth: 120 }}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <LinearProgress
                              variant="determinate"
                              value={Math.min(utilization, 100)}
                              color={getUtilizationColor(utilization)}
                              sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                            />
                            <Typography variant="caption" fontWeight="bold">
                              {utilization.toFixed(1)}%
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={
                            utilization >= 100 ? 'Excedido' :
                            utilization >= 90 ? 'Crítico' :
                            utilization >= 75 ? 'Alerta' : 'Normal'
                          }
                          color={getUtilizationColor(utilization)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={() => handleEditBudget(area)}
                          color="primary"
                        >
                          <Edit />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Edit Budget Modal */}
      <Dialog open={editModalOpen} onClose={() => setEditModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Editar Presupuesto - {selectedArea?.name}
        </DialogTitle>
        <DialogContent>
          <Box mb={3}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Presupuesto Actual: {selectedArea && formatCurrency(selectedArea.budget)}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Ejecutado: {selectedArea && formatCurrency(selectedArea.spent)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Comprometido: {selectedArea && formatCurrency(selectedArea.committed)}
            </Typography>
          </Box>

          <TextField
            fullWidth
            label="Nuevo Presupuesto"
            type="number"
            value={newBudget}
            onChange={(e) => setNewBudget(e.target.value)}
            InputProps={{
              startAdornment: <Typography color="text.secondary">$</Typography>,
            }}
            helperText={newBudget && `Nuevo presupuesto: ${formatCurrency(parseFloat(newBudget) || 0)}`}
          />

          {selectedArea && newBudget && (
            <Box mt={2}>
              <Alert 
                severity={
                  parseFloat(newBudget) < (selectedArea.spent + selectedArea.committed) ? 'error' : 'info'
                }
              >
                {parseFloat(newBudget) < (selectedArea.spent + selectedArea.committed) ? (
                  <Typography variant="body2">
                    ⚠️ El nuevo presupuesto es menor al monto ya ejecutado y comprometido
                  </Typography>
                ) : (
                  <Typography variant="body2">
                    ✓ Nuevo disponible: {formatCurrency(parseFloat(newBudget) - selectedArea.spent - selectedArea.committed)}
                  </Typography>
                )}
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditModalOpen(false)}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveBudget}
            disabled={!newBudget || parseFloat(newBudget) <= 0}
          >
            Guardar Cambios
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BudgetManagementView;