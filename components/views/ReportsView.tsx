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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  LinearProgress,
  Alert,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { es } from 'date-fns/locale';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { GetApp, TrendingUp, TrendingDown, Assessment, MonetizationOn, Schedule, Warning } from '@mui/icons-material';
import { useData } from '@/lib/contexts/DataContext';
import { mockSuppliers, mockExpenseAreas, mockUsers } from '@/lib/mockData';

const ReportsView: React.FC = () => {
  const { accounts } = useData();
  const [startDate, setStartDate] = useState<Date | null>(new Date(2024, 0, 1));
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  const [selectedArea, setSelectedArea] = useState('all');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatCurrencyShort = (amount: number) => {
    if (amount >= 1000000000) {
      return `$${(amount / 1000000000).toFixed(1)}B`;
    } else if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(1)}K`;
    }
    return `$${amount}`;
  };

  // Filter accounts by date range and area
  const filteredAccounts = accounts.filter(acc => {
    const accDate = new Date(acc.generationDate);
    const dateInRange = (!startDate || accDate >= startDate) && (!endDate || accDate <= endDate);
    const areaMatch = selectedArea === 'all' || acc.expenseAreaId === selectedArea;
    return dateInRange && areaMatch;
  });

  // Calculate KPIs
  const totalAmount = filteredAccounts.reduce((sum, acc) => sum + acc.amount, 0);
  const paidAmount = filteredAccounts.filter(acc => acc.status === 'pagado').reduce((sum, acc) => sum + acc.amount, 0);
  const pendingAmount = filteredAccounts.filter(acc => !['pagado', 'descargado'].includes(acc.status)).reduce((sum, acc) => sum + acc.amount, 0);
  const urgentCount = filteredAccounts.filter(acc => acc.priority === 'Urgente').length;
  const averageProcessingTime = 5.2; // Mock data
  const paymentEfficiency = totalAmount > 0 ? (paidAmount / totalAmount) * 100 : 0;

  // Monthly expenses data
  const monthlyData = React.useMemo(() => {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return months.map((month, index) => {
      const monthAccounts = filteredAccounts.filter(acc => {
        const accDate = new Date(acc.generationDate);
        return accDate.getMonth() === index;
      });
      
      const total = monthAccounts.reduce((sum, acc) => sum + acc.amount, 0);
      const paid = monthAccounts.filter(acc => acc.status === 'pagado').reduce((sum, acc) => sum + acc.amount, 0);
      const pending = total - paid;
      
      return {
        month,
        total: total / 1000000, // Convert to millions
        paid: paid / 1000000,
        pending: pending / 1000000,
        count: monthAccounts.length,
      };
    });
  }, [filteredAccounts]);

  // Expenses by area
  const areaData = React.useMemo(() => {
    return mockExpenseAreas.map(area => {
      const areaAccounts = filteredAccounts.filter(acc => acc.expenseAreaId === area.id);
      const total = areaAccounts.reduce((sum, acc) => sum + acc.amount, 0);
      const utilization = area.budget > 0 ? ((area.spent + area.committed) / area.budget) * 100 : 0;
      
      return {
        name: area.name,
        amount: total / 1000000,
        budget: area.budget / 1000000,
        utilization,
        count: areaAccounts.length,
      };
    });
  }, [filteredAccounts]);

  // Status distribution
  const statusData = React.useMemo(() => {
    const statusCounts = filteredAccounts.reduce((acc, account) => {
      const status = account.status;
      acc[status] = (acc[status] || 0) + account.amount;
      return acc;
    }, {} as Record<string, number>);

    const statusLabels = {
      'por_asignar': 'Por Asignar',
      'por_causar': 'Por Causar',
      'por_pagar': 'Por Pagar',
      'procesando': 'Procesando',
      'descargado': 'Descargado',
      'pagado': 'Pagado',
      'rechazado': 'Rechazado',
      'requiere_aprobacion': 'Req. Aprobación',
    };

    return Object.entries(statusCounts).map(([status, amount]) => ({
      name: statusLabels[status as keyof typeof statusLabels] || status,
      value: amount / 1000000,
      count: filteredAccounts.filter(acc => acc.status === status).length,
    }));
  }, [filteredAccounts]);

  // Supplier performance
  const supplierData = React.useMemo(() => {
    return mockSuppliers.map(supplier => {
      const supplierAccounts = filteredAccounts.filter(acc => acc.supplierId === supplier.id);
      const total = supplierAccounts.reduce((sum, acc) => sum + acc.amount, 0);
      const avgDays = supplierAccounts.length > 0 ? 
        supplierAccounts.reduce((sum, acc) => {
          const days = Math.floor((new Date().getTime() - new Date(acc.generationDate).getTime()) / (1000 * 60 * 60 * 24));
          return sum + days;
        }, 0) / supplierAccounts.length : 0;
      
      return {
        name: supplier.name.length > 20 ? supplier.name.substring(0, 20) + '...' : supplier.name,
        amount: total / 1000000,
        count: supplierAccounts.length,
        avgDays: Math.round(avgDays),
        credit: supplier.creditInFavorOfCompany / 1000000,
      };
    }).filter(s => s.count > 0).sort((a, b) => b.amount - a.amount).slice(0, 8);
  }, [filteredAccounts]);

  // Weekly trend data
  const weeklyTrendData = React.useMemo(() => {
    const weeks = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const weekStart = new Date(now.getTime() - (i * 7 * 24 * 60 * 60 * 1000));
      const weekEnd = new Date(weekStart.getTime() + (6 * 24 * 60 * 60 * 1000));
      
      const weekAccounts = filteredAccounts.filter(acc => {
        const accDate = new Date(acc.generationDate);
        return accDate >= weekStart && accDate <= weekEnd;
      });
      
      const total = weekAccounts.reduce((sum, acc) => sum + acc.amount, 0);
      const paid = weekAccounts.filter(acc => acc.status === 'pagado').reduce((sum, acc) => sum + acc.amount, 0);
      
      weeks.push({
        week: `S${12-i}`,
        total: total / 1000000,
        paid: paid / 1000000,
        efficiency: total > 0 ? (paid / total) * 100 : 0,
      });
    }
    return weeks;
  }, [filteredAccounts]);

  const COLORS = ['#1f9c94', '#fbc33c', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dda0dd'];

  const handleExportReport = () => {
    console.log('Exporting comprehensive report...');
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" color="primary.main" gutterBottom>
          Dashboard de Reportes y Análisis
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Análisis visual completo del sistema de cuentas por pagar
        </Typography>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={3}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
                <DatePicker
                  label="Fecha Inicio"
                  value={startDate}
                  onChange={setStartDate}
                  slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={3}>
              <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
                <DatePicker
                  label="Fecha Fin"
                  value={endDate}
                  onChange={setEndDate}
                  slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Área de Gasto</InputLabel>
                <Select
                  value={selectedArea}
                  label="Área de Gasto"
                  onChange={(e) => setSelectedArea(e.target.value)}
                >
                  <MenuItem value="all">Todas las Áreas</MenuItem>
                  {mockExpenseAreas.map(area => (
                    <MenuItem key={area.id} value={area.id}>
                      {area.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Button
                variant="contained"
                startIcon={<GetApp />}
                onClick={handleExportReport}
                fullWidth
                size="large"
              >
                Exportar Reporte
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'primary.main' }}>
            <CardContent>
              <Box display="flex" flexDirection="column" alignItems="center">
                <Assessment color="primary" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" fontWeight="bold" color="primary.main">
                  {filteredAccounts.length}
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Total Cuentas
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'info.main' }}>
            <CardContent>
              <Box display="flex" flexDirection="column" alignItems="center">
                <MonetizationOn color="info" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h5" fontWeight="bold" color="info.main">
                  {formatCurrencyShort(totalAmount)}
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Monto Total
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'success.main' }}>
            <CardContent>
              <Box display="flex" flexDirection="column" alignItems="center">
                <TrendingUp color="success" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h5" fontWeight="bold" color="success.main">
                  {paymentEfficiency.toFixed(1)}%
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Eficiencia Pago
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'warning.main' }}>
            <CardContent>
              <Box display="flex" flexDirection="column" alignItems="center">
                <Warning color="warning" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" fontWeight="bold" color="warning.main">
                  {urgentCount}
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Urgentes
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'secondary.main' }}>
            <CardContent>
              <Box display="flex" flexDirection="column" alignItems="center">
                <Schedule color="secondary" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h5" fontWeight="bold" color="secondary.main">
                  {averageProcessingTime}d
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Tiempo Promedio
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'error.main' }}>
            <CardContent>
              <Box display="flex" flexDirection="column" alignItems="center">
                <TrendingDown color="error" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h5" fontWeight="bold" color="error.main">
                  {formatCurrencyShort(pendingAmount)}
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Pendiente
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Row 1 */}
      <Grid container spacing={3} mb={4}>
        {/* Monthly Trend */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Tendencia Mensual de Gastos (Millones COP)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number) => [`$${value.toFixed(1)}M`, '']}
                    labelFormatter={(label) => `Mes: ${label}`}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="total" 
                    stackId="1" 
                    stroke="#1f9c94" 
                    fill="#1f9c94" 
                    fillOpacity={0.6}
                    name="Total"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="paid" 
                    stackId="2" 
                    stroke="#4ecdc4" 
                    fill="#4ecdc4" 
                    fillOpacity={0.8}
                    name="Pagado"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Status Distribution */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Distribución por Estado
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`$${value.toFixed(1)}M`, 'Monto']} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Row 2 */}
      <Grid container spacing={3} mb={4}>
        {/* Area Performance */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Gastos por Área (Millones COP)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={areaData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={80} />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      `$${value.toFixed(1)}M`, 
                      name === 'amount' ? 'Gastado' : 'Presupuesto'
                    ]}
                  />
                  <Legend />
                  <Bar dataKey="amount" fill="#1f9c94" name="Gastado" />
                  <Bar dataKey="budget" fill="#fbc33c" name="Presupuesto" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Weekly Efficiency Trend */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Tendencia Semanal de Eficiencia
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weeklyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="total" fill="#1f9c94" name="Total (M)" />
                  <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="efficiency" 
                    stroke="#ff6b6b" 
                    strokeWidth={3}
                    name="Eficiencia (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Supplier Performance Table */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Rendimiento de Proveedores Top
              </Typography>
              <Grid container spacing={2}>
                {supplierData.map((supplier, index) => (
                  <Grid item xs={12} sm={6} md={3} key={index}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                          {supplier.name}
                        </Typography>
                        <Box mb={1}>
                          <Typography variant="body2" color="text.secondary">
                            Monto Total
                          </Typography>
                          <Typography variant="h6" color="primary.main">
                            ${supplier.amount.toFixed(1)}M
                          </Typography>
                        </Box>
                        <Box mb={1}>
                          <Typography variant="body2" color="text.secondary">
                            Facturas: {supplier.count} | Días Prom: {supplier.avgDays}
                          </Typography>
                        </Box>
                        {supplier.credit > 0 && (
                          <Chip 
                            label={`Crédito: $${supplier.credit.toFixed(1)}M`}
                            color="success"
                            size="small"
                          />
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Budget Utilization Progress */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Utilización Presupuestal por Área
              </Typography>
              <Grid container spacing={3}>
                {mockExpenseAreas.map((area) => {
                  const utilization = ((area.spent + area.committed) / area.budget) * 100;
                  const available = area.budget - area.spent - area.committed;
                  
                  return (
                    <Grid item xs={12} sm={6} md={3} key={area.id}>
                      <Box>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {area.name}
                          </Typography>
                          <Chip 
                            label={`${utilization.toFixed(1)}%`}
                            color={
                              utilization >= 90 ? 'error' :
                              utilization >= 75 ? 'warning' : 'success'
                            }
                            size="small"
                          />
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(utilization, 100)}
                          color={
                            utilization >= 90 ? 'error' :
                            utilization >= 75 ? 'warning' : 'primary'
                          }
                          sx={{ height: 8, borderRadius: 4, mb: 1 }}
                        />
                        <Box display="flex" justifyContent="space-between">
                          <Typography variant="caption" color="text.secondary">
                            Disponible: {formatCurrencyShort(available)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Total: {formatCurrencyShort(area.budget)}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Performance Alerts */}
      {urgentCount > 5 && (
        <Box mt={4}>
          <Alert severity="warning">
            <Typography variant="subtitle2" fontWeight="bold">
              Alto Número de Facturas Urgentes
            </Typography>
            Hay {urgentCount} facturas marcadas como urgentes que requieren atención inmediata.
          </Alert>
        </Box>
      )}

      {paymentEfficiency < 70 && (
        <Box mt={2}>
          <Alert severity="error">
            <Typography variant="subtitle2" fontWeight="bold">
              Baja Eficiencia de Pagos
            </Typography>
            La eficiencia de pagos está en {paymentEfficiency.toFixed(1)}%. Se recomienda revisar el proceso.
          </Alert>
        </Box>
      )}
    </Container>
  );
};

export default ReportsView;