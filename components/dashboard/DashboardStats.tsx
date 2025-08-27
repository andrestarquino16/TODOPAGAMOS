'use client';

import React from 'react';
import { Grid, Card, CardContent, Typography, Box, Chip, LinearProgress } from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Schedule,
  AccountBalance,
  Assessment,
  Warning,
} from '@mui/icons-material';
import { useData } from '@/lib/contexts/DataContext';
import { useAuth } from '@/lib/contexts/AuthContext';
import { mockSuppliers, mockExpenseAreas } from '@/lib/mockData';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, color, trend }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const displayValue = typeof value === 'number' && title.includes('Total') ? formatCurrency(value) : value;

  return (
    <Card sx={{ 
      height: '100%', 
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': { 
        transform: 'translateY(-4px)',
        boxShadow: 4 
      },
      border: `2px solid transparent`,
      '&:hover': {
        borderColor: `${color}.main`
      }
    }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box>
            <Typography color="text.secondary" variant="body2" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight="bold" color={`${color}.main`}>
              {displayValue}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" mt={1}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box color={`${color}.main`}>
            {icon}
          </Box>
        </Box>
        
        {trend && (
          <Box display="flex" alignItems="center" gap={1}>
            {trend.isPositive ? 
              <TrendingUp color="success" fontSize="small" /> : 
              <TrendingDown color="error" fontSize="small" />
            }
            <Typography 
              variant="body2" 
              color={trend.isPositive ? 'success.main' : 'error.main'}
            >
              {trend.isPositive ? '+' : ''}{trend.value}% vs mes anterior
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const DashboardStats: React.FC = () => {
  const { accounts } = useData();
  const { currentUser } = useAuth();

  // Calculate statistics based on user role
  const getStatsForUser = () => {
    let filteredAccounts = accounts;

    // Filter by role
    switch (currentUser?.role) {
      case 'ejecutor':
        filteredAccounts = accounts.filter(acc => acc.assignedExecutiveId === currentUser.id);
        break;
      case 'contabilidad':
        filteredAccounts = accounts.filter(acc => acc.status === 'por_causar');
        break;
      case 'tesoreria':
        filteredAccounts = accounts.filter(acc => ['procesando', 'descargado'].includes(acc.status));
        break;
      case 'gerencia':
        // Gerencia can see all accounts
        break;
    }

    const totalAmount = filteredAccounts.reduce((sum, acc) => sum + acc.amount, 0);
    const urgentCount = filteredAccounts.filter(acc => acc.priority === 'Urgente').length;
    const pendingCount = filteredAccounts.filter(acc => ['por_causar', 'por_pagar'].includes(acc.status)).length;
    const processedThisMonth = filteredAccounts.filter(acc => 
      ['pagado', 'descargado'].includes(acc.status) &&
      new Date(acc.generationDate).getMonth() === new Date().getMonth()
    ).length;

    // Overdue accounts
    const today = new Date();
    const overdueCount = filteredAccounts.filter(acc => 
      new Date(acc.dueDate) < today && !['pagado', 'descargado'].includes(acc.status)
    ).length;

    // Budget utilization (for areas the user has access to)
    const userAreas = currentUser?.role === 'gerencia' ? 
      mockExpenseAreas : 
      mockExpenseAreas.filter(area => currentUser?.areaIds?.includes(area.id));
    
    const totalBudget = userAreas.reduce((sum, area) => sum + area.budget, 0);
    const totalSpent = userAreas.reduce((sum, area) => sum + area.spent, 0);
    const budgetUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

    return {
      totalAmount,
      urgentCount,
      pendingCount,
      overdueCount,
      processedThisMonth,
      budgetUtilization,
      accountCount: filteredAccounts.length,
      userAreas,
      totalBudget,
      totalSpent
    };
  };

  const stats = getStatsForUser();

  const getRoleSpecificStats = () => {
    switch (currentUser?.role) {
      case 'ejecutor':
        return [
          {
            title: 'Cuentas Asignadas',
            value: stats.accountCount,
            subtitle: `${stats.urgentCount} urgentes`,
            icon: <Assessment fontSize="large" />,
            color: 'primary' as const,
            trend: { value: 12, isPositive: true }
          },
          {
            title: 'Total por Pagar',
            value: stats.totalAmount,
            subtitle: 'Facturas pendientes',
            icon: <AccountBalance fontSize="large" />,
            color: 'warning' as const,
            trend: { value: 8, isPositive: false }
          },
          {
            title: 'Presupuesto Utilizado',
            value: `${stats.budgetUtilization.toFixed(1)}%`,
            subtitle: 'De las áreas asignadas',
            icon: <TrendingUp fontSize="large" />,
            color: stats.budgetUtilization > 80 ? 'error' : 'success' as const,
          },
          {
            title: 'Vencidas',
            value: stats.overdueCount,
            subtitle: 'Requieren atención',
            icon: <Warning fontSize="large" />,
            color: 'error' as const,
          },
        ];

      case 'contabilidad':
        return [
          {
            title: 'Por Causar',
            value: stats.accountCount,
            subtitle: 'Requieren procesamiento',
            icon: <Schedule fontSize="large" />,
            color: 'primary' as const,
            trend: { value: 5, isPositive: true }
          },
          {
            title: 'Monto Total',
            value: stats.totalAmount,
            subtitle: 'En proceso de causación',
            icon: <AccountBalance fontSize="large" />,
            color: 'warning' as const,
          },
          {
            title: 'Urgentes',
            value: stats.urgentCount,
            subtitle: 'Prioridad alta',
            icon: <Warning fontSize="large" />,
            color: 'error' as const,
          },
          {
            title: 'Procesadas Hoy',
            value: stats.processedThisMonth,
            subtitle: 'Este mes',
            icon: <TrendingUp fontSize="large" />,
            color: 'success' as const,
            trend: { value: 15, isPositive: true }
          },
        ];

      case 'tesoreria':
        return [
          {
            title: 'En Proceso',
            value: stats.accountCount,
            subtitle: 'Órdenes de pago activas',
            icon: <Assessment fontSize="large" />,
            color: 'primary' as const,
          },
          {
            title: 'Monto a Descargar',
            value: stats.totalAmount,
            subtitle: 'Pendiente de descarga',
            icon: <AccountBalance fontSize="large" />,
            color: 'warning' as const,
          },
          {
            title: 'Descargadas',
            value: stats.processedThisMonth,
            subtitle: 'Este mes',
            icon: <TrendingUp fontSize="large" />,
            color: 'success' as const,
            trend: { value: 22, isPositive: true }
          },
          {
            title: 'Alertas Activas',
            value: stats.urgentCount + stats.overdueCount,
            subtitle: 'Duplicados y vencidas',
            icon: <Warning fontSize="large" />,
            color: 'error' as const,
          },
        ];

      case 'gerencia':
        return [
          {
            title: 'Total en Sistema',
            value: stats.accountCount,
            subtitle: 'Todas las cuentas',
            icon: <Assessment fontSize="large" />,
            color: 'primary' as const,
            trend: { value: 18, isPositive: true }
          },
          {
            title: 'Monto Total',
            value: stats.totalAmount,
            subtitle: 'En cuentas por pagar',
            icon: <AccountBalance fontSize="large" />,
            color: 'secondary' as const,
          },
          {
            title: 'Eficiencia Presupuestal',
            value: `${stats.budgetUtilization.toFixed(1)}%`,
            subtitle: 'Utilización promedio',
            icon: <TrendingUp fontSize="large" />,
            color: stats.budgetUtilization > 85 ? 'error' : stats.budgetUtilization > 70 ? 'warning' : 'success' as const,
          },
          {
            title: 'Requieren Aprobación',
            value: accounts.filter(acc => acc.status === 'requiere_aprobacion').length,
            subtitle: 'Decisión gerencial',
            icon: <Warning fontSize="large" />,
            color: 'warning' as const,
          },
        ];

      default:
        return [];
    }
  };

  const roleStats = getRoleSpecificStats();

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" gutterBottom color="primary.main">
        Panel de Control - {currentUser?.role?.toUpperCase()}
      </Typography>
      
      <Grid container spacing={3} mb={4}>
        {roleStats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <StatCard {...stat} />
          </Grid>
        ))}
      </Grid>

      {/* Additional role-specific widgets */}
      {currentUser?.role === 'gerencia' && (
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Resumen por Área de Gasto
                </Typography>
                <Grid container spacing={2}>
                  {mockExpenseAreas.map((area) => {
                    const utilization = ((area.spent + area.committed) / area.budget) * 100;
                    return (
                      <Grid item xs={12} sm={6} md={3} key={area.id}>
                        <Box p={2} border={1} borderColor="grey.200" borderRadius={2}>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {area.name}
                          </Typography>
                          <Typography variant="h6" color="primary.main">
                            {utilization.toFixed(1)}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(utilization, 100)}
                            color={utilization > 90 ? 'error' : utilization > 75 ? 'warning' : 'primary'}
                            sx={{ mt: 1, height: 6, borderRadius: 3 }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(area.budget - area.spent - area.committed)} disponible
                          </Typography>
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Alert Panel for Treasury */}
      {currentUser?.role === 'tesoreria' && (
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} md={6}>
            <Card sx={{ borderLeft: '4px solid', borderLeftColor: 'warning.main' }}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" color="warning.main" gutterBottom>
                  Alertas de Duplicados
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  Facturas que podrían estar duplicadas en el sistema
                </Typography>
                <Box display="flex" alignItems="center" gap={2}>
                  <Chip label="2 Posibles" color="warning" size="small" />
                  <Typography variant="caption">
                    Última verificación: Hoy 09:15 AM
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card sx={{ borderLeft: '4px solid', borderLeftColor: 'info.main' }}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" color="info.main" gutterBottom>
                  Saldos a Favor
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  Proveedores con crédito disponible
                </Typography>
                <Box display="flex" alignItems="center" gap={2}>
                  <Chip 
                    label={`${mockSuppliers.filter(s => s.creditInFavorOfCompany > 0).length} Proveedores`} 
                    color="info" 
                    size="small" 
                  />
                  <Typography variant="caption">
                    Total: {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(
                      mockSuppliers.reduce((sum, s) => sum + s.creditInFavorOfCompany, 0)
                    )}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Quick Actions for Executor */}
      {currentUser?.role === 'ejecutor' && stats.overdueCount > 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card sx={{ borderLeft: '4px solid', borderLeftColor: 'error.main', backgroundColor: 'error.50' }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="h6" fontWeight="bold" color="error.main">
                      ⚠️ Facturas Vencidas
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tienes {stats.overdueCount} facturas vencidas que requieren atención inmediata
                    </Typography>
                  </Box>
                  <Chip 
                    label={`${stats.overdueCount} Vencidas`} 
                    color="error" 
                    variant="outlined"
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default DashboardStats;