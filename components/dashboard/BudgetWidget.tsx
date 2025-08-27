'use client';

import React from 'react';
import { Card, CardContent, Typography, LinearProgress, Box, Chip } from '@mui/material';
import { ExpenseArea } from '@/types/models';
import { TrendingUp, TrendingDown, Pause } from '@mui/icons-material';

interface BudgetWidgetProps {
  area: ExpenseArea;
}

const BudgetWidget: React.FC<BudgetWidgetProps> = ({ area }) => {
  const usedPercentage = ((area.spent + area.committed) / area.budget) * 100;
  const spentPercentage = (area.spent / area.budget) * 100;
  const available = area.budget - area.spent - area.committed;
  
  // Calculate prorated weekly budget (monthly budget / 4.33 weeks per month)
  const weeklyBudget = area.budget / 12 * 4.33; // Annual budget / 12 months * 4.33 weeks per month
  const currentWeek = Math.ceil(new Date().getDate() / 7);
  const weeklySpent = area.spent / (new Date().getDate() / 7); // Approximate weekly spending
  const weeklyAvailable = weeklyBudget - weeklySpent;

  const getStatusColor = () => {
    if (usedPercentage >= 90) return 'error';
    if (usedPercentage >= 75) return 'warning';
    return 'success';
  };

  const getStatusIcon = () => {
    if (usedPercentage >= 90) return <TrendingDown />;
    if (usedPercentage >= 75) return <Pause />;
    return <TrendingUp />;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card sx={{ height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-2px)' } }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Typography variant="h6" fontWeight="bold" color="text.primary">
            {area.name}
          </Typography>
          <Chip
            icon={getStatusIcon()}
            label={`${usedPercentage.toFixed(1)}%`}
            color={getStatusColor()}
            size="small"
          />
        </Box>

        <Box mb={2}>
          <LinearProgress
            variant="determinate"
            value={Math.min(spentPercentage, 100)}
            sx={{
              height: 8,
              borderRadius: 4,
              backgroundColor: 'grey.200',
              '& .MuiLinearProgress-bar': {
                backgroundColor: getStatusColor() === 'error' ? 'error.main' : 
                                getStatusColor() === 'warning' ? 'warning.main' : 'primary.main',
              },
            }}
          />
          <LinearProgress
            variant="determinate"
            value={Math.min(usedPercentage, 100)}
            sx={{
              height: 8,
              borderRadius: 4,
              mt: -1,
              backgroundColor: 'transparent',
              '& .MuiLinearProgress-bar': {
                backgroundColor: 'grey.400',
                opacity: 0.5,
              },
            }}
          />
        </Box>

        <Box display="flex" justifyContent="space-between" mb={1}>
          <Typography variant="body2" color="text.secondary">
            Presupuesto Total
          </Typography>
          <Typography variant="body2" fontWeight="bold">
            {formatCurrency(area.budget)}
          </Typography>
        </Box>

        <Box display="flex" justifyContent="space-between" mb={1}>
          <Typography variant="body2" color="text.secondary">
            Ejecutado
          </Typography>
          <Typography variant="body2" color="error.main">
            {formatCurrency(area.spent)}
          </Typography>
        </Box>

        <Box display="flex" justifyContent="space-between" mb={1}>
          <Typography variant="body2" color="text.secondary">
            Comprometido
          </Typography>
          <Typography variant="body2" color="warning.main">
            {formatCurrency(area.committed)}
          </Typography>
        </Box>

        <Box display="flex" justifyContent="space-between">
          <Typography variant="body2" color="text.secondary">
            Disponible
          </Typography>
          <Typography 
            variant="body2" 
            fontWeight="bold"
            color={available < 0 ? 'error.main' : 'success.main'}
          >
            {formatCurrency(available)}
          </Typography>
        </Box>

        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" fontWeight="bold">
            Presupuesto Semanal Prorrateado
          </Typography>
          <Box display="flex" justifyContent="space-between" mt={1}>
            <Typography variant="caption" color="text.secondary">
              Semanal Asignado
            </Typography>
            <Typography variant="caption" fontWeight="bold">
              {formatCurrency(weeklyBudget)}
            </Typography>
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Typography variant="caption" color="text.secondary">
              Disponible Esta Semana
            </Typography>
            <Typography 
              variant="caption" 
              fontWeight="bold"
              color={weeklyAvailable < 0 ? 'error.main' : 'success.main'}
            >
              {formatCurrency(weeklyAvailable)}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default BudgetWidget;