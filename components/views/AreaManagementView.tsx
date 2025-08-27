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
  IconButton,
  Chip,
  Alert,
} from '@mui/material';
import { Add, Edit, Delete, Business } from '@mui/icons-material';
import { mockExpenseAreas } from '@/lib/mockData';
import { ExpenseArea } from '@/types/models';

const AreaManagementView: React.FC = () => {
  const [areas, setAreas] = useState<ExpenseArea[]>(mockExpenseAreas);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<ExpenseArea | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    budget: '',
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleOpenModal = (area?: ExpenseArea) => {
    if (area) {
      setEditingArea(area);
      setFormData({
        name: area.name,
        budget: area.budget.toString(),
      });
    } else {
      setEditingArea(null);
      setFormData({
        name: '',
        budget: '',
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingArea(null);
    setFormData({ name: '', budget: '' });
  };

  const handleSave = () => {
    if (formData.name && formData.budget) {
      if (editingArea) {
        // Edit existing area
        setAreas(prev => prev.map(area =>
          area.id === editingArea.id
            ? { ...area, name: formData.name, budget: parseFloat(formData.budget) }
            : area
        ));
      } else {
        // Add new area
        const newArea: ExpenseArea = {
          id: `area-${Date.now()}`,
          name: formData.name,
          budget: parseFloat(formData.budget),
          spent: 0,
          committed: 0,
        };
        setAreas(prev => [...prev, newArea]);
      }
      handleCloseModal();
    }
  };

  const handleDelete = (areaId: string) => {
    const area = areas.find(a => a.id === areaId);
    if (area && area.spent === 0 && area.committed === 0) {
      setAreas(prev => prev.filter(a => a.id !== areaId));
    }
  };

  const canDeleteArea = (area: ExpenseArea) => {
    return area.spent === 0 && area.committed === 0;
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" color="primary.main" gutterBottom>
          Gestión de Áreas de Gasto
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Administración de áreas organizacionales y sus presupuestos
        </Typography>
      </Box>

      {/* Summary Card */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'primary.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Total Áreas
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="primary.main">
                    {areas.length}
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
                    Presupuesto Total
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="success.main">
                    {formatCurrency(areas.reduce((sum, area) => sum + area.budget, 0))}
                  </Typography>
                </Box>
                <Business color="success" sx={{ fontSize: 40 }} />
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
                    Promedio por Área
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="info.main">
                    {formatCurrency(areas.reduce((sum, area) => sum + area.budget, 0) / areas.length)}
                  </Typography>
                </Box>
                <Business color="info" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Areas Table */}
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" fontWeight="bold">
              Áreas de Gasto Registradas
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => handleOpenModal()}
              color="primary"
            >
              Nueva Área
            </Button>
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Nombre del Área</strong></TableCell>
                  <TableCell align="right"><strong>Presupuesto Asignado</strong></TableCell>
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
                        <Typography variant="body2" fontWeight="bold">
                          {utilization.toFixed(1)}%
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={
                            utilization >= 100 ? 'Excedido' :
                            utilization >= 90 ? 'Crítico' :
                            utilization >= 75 ? 'Alerta' : 'Normal'
                          }
                          color={
                            utilization >= 100 ? 'error' :
                            utilization >= 90 ? 'error' :
                            utilization >= 75 ? 'warning' : 'success'
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenModal(area)}
                          color="primary"
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(area.id)}
                          color="error"
                          disabled={!canDeleteArea(area)}
                        >
                          <Delete />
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

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingArea ? 'Editar Área de Gasto' : 'Nueva Área de Gasto'}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={3} mt={2}>
            <TextField
              fullWidth
              label="Nombre del Área"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Ej: Logística, Operaciones, Comercial"
            />
            
            <TextField
              fullWidth
              label="Presupuesto Inicial"
              type="number"
              value={formData.budget}
              onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
              InputProps={{
                startAdornment: <Typography color="text.secondary">$</Typography>,
              }}
              helperText={formData.budget && `Presupuesto: ${formatCurrency(parseFloat(formData.budget) || 0)}`}
            />

            {editingArea && (editingArea.spent > 0 || editingArea.committed > 0) && (
              <Alert severity="warning">
                <Typography variant="body2">
                  Esta área tiene movimientos registrados. Los cambios en el presupuesto 
                  afectarán la disponibilidad actual.
                </Typography>
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!formData.name || !formData.budget || parseFloat(formData.budget) <= 0}
          >
            {editingArea ? 'Guardar Cambios' : 'Crear Área'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AreaManagementView;