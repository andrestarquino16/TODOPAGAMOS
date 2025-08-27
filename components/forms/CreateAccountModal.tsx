'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  Box,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  Typography,
  FormControlLabel,
  Switch,
  Alert,
  LinearProgress,
  Card,
  CardContent,
  Grid,
  Chip,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { es } from 'date-fns/locale';
import { PayableAccount, InvoiceType, InvoicePriority } from '@/types/models';
import { useData } from '@/lib/contexts/DataContext';
import { useAuth } from '@/lib/contexts/AuthContext';
import { mockSuppliers, mockExpenseAreas } from '@/lib/mockData';
import { CloudUpload, CheckCircle, Info, Warning } from '@mui/icons-material';

interface CreateAccountModalProps {
  open: boolean;
  onClose: () => void;
}

const steps = [
  'Información Básica',
  'Detalles Financieros',
  'Configuración Avanzada',
  'Revisión y Confirmación'
];

const CreateAccountModal: React.FC<CreateAccountModalProps> = ({ open, onClose }) => {
  const { addAccount, addNotification } = useData();
  const { currentUser } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [formData, setFormData] = useState({
    invoiceNumber: '',
    supplierId: '',
    expenseAreaId: '',
    dueDate: null as Date | null,
    amount: '',
    description: '',
    priority: 'Pendiente' as InvoicePriority,
    type: 'Normal' as InvoiceType,
    isRecurring: false,
    recurrencePeriod: null as 'semanal' | 'mensual' | null,
    invoiceFile: null as File | null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 0: // Información Básica
        if (!formData.invoiceNumber) newErrors.invoiceNumber = 'Número de factura requerido';
        if (!formData.supplierId) newErrors.supplierId = 'Proveedor requerido';
        if (!formData.expenseAreaId) newErrors.expenseAreaId = 'Área de gasto requerida';
        break;
      case 1: // Detalles Financieros
        if (!formData.dueDate) newErrors.dueDate = 'Fecha de vencimiento requerida';
        if (!formData.amount || parseFloat(formData.amount) <= 0) newErrors.amount = 'Monto debe ser mayor a 0';
        if (!formData.description) newErrors.description = 'Descripción requerida';
        break;
      case 2: // Configuración Avanzada
        if (formData.isRecurring && !formData.recurrencePeriod) {
          newErrors.recurrencePeriod = 'Periodo de recurrencia requerido';
        }
        break;
      case 3: // Revisión
        if (!formData.invoiceFile) newErrors.invoiceFile = 'Archivo de factura requerido';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!currentUser) return;

    setLoading(true);
    
    // Simulate API call with upload
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 20;
      });
    }, 300);

    await new Promise(resolve => setTimeout(resolve, 2000));

    const newAccount: Omit<PayableAccount, 'id'> = {
      invoiceNumber: formData.invoiceNumber,
      supplierId: formData.supplierId,
      assignedExecutiveId: currentUser.id,
      expenseAreaId: formData.expenseAreaId,
      generationDate: new Date().toISOString().split('T')[0],
      dueDate: formData.dueDate!.toISOString().split('T')[0],
      amount: parseFloat(formData.amount),
      description: formData.description,
      invoiceUrl: `/facturas/${formData.invoiceNumber.toLowerCase()}.pdf`,
      status: formData.type === 'Anticipo' || formData.type === 'Recarga' ? 'procesando' : 'por_causar',
      priority: formData.priority,
      type: formData.type,
      isRecurring: formData.isRecurring,
      recurrencePeriod: formData.isRecurring ? formData.recurrencePeriod : null,
    };

    addAccount(newAccount);
    
    // Add notification based on account type
    const notificationMessage = formData.type === 'Anticipo' || formData.type === 'Recarga' 
      ? 'Factura enviada directamente a procesamiento'
      : 'Factura creada y enviada a contabilidad';
      
    addNotification({
      userId: currentUser.id,
      title: 'Nueva factura creada',
      message: notificationMessage,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });

    setLoading(false);
    handleClose();
  };

  const handleClose = () => {
    setActiveStep(0);
    setFormData({
      invoiceNumber: '',
      supplierId: '',
      expenseAreaId: '',
      dueDate: null,
      amount: '',
      description: '',
      priority: 'Pendiente',
      type: 'Normal',
      isRecurring: false,
      recurrencePeriod: null,
      invoiceFile: null,
    });
    setErrors({});
    setUploadProgress(0);
    onClose();
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, invoiceFile: file }));
    }
  };

  const formatCurrency = (amount: string) => {
    if (!amount) return '';
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(parseFloat(amount));
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box display="flex" flexDirection="column" gap={3}>
            <Typography variant="h6" color="primary.main" gutterBottom>
              Información Básica de la Factura
            </Typography>
            
            <TextField
              fullWidth
              label="Número de Factura *"
              value={formData.invoiceNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, invoiceNumber: e.target.value }))}
              error={!!errors.invoiceNumber}
              helperText={errors.invoiceNumber || 'Ejemplo: FV-2024-001'}
              placeholder="FV-2024-XXX"
            />
            
            <Autocomplete
              options={mockSuppliers}
              getOptionLabel={(option) => `${option.name} - NIT: ${option.nit}`}
              value={mockSuppliers.find(s => s.id === formData.supplierId) || null}
              onChange={(_, value) => setFormData(prev => ({ ...prev, supplierId: value?.id || '' }))}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Proveedor *"
                  error={!!errors.supplierId}
                  helperText={errors.supplierId}
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {option.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      NIT: {option.nit} • {option.contactEmail}
                    </Typography>
                  </Box>
                </Box>
              )}
            />

            <FormControl fullWidth error={!!errors.expenseAreaId}>
              <InputLabel>Área de Gasto *</InputLabel>
              <Select
                value={formData.expenseAreaId}
                label="Área de Gasto *"
                onChange={(e) => setFormData(prev => ({ ...prev, expenseAreaId: e.target.value }))}
              >
                {mockExpenseAreas
                  .filter(area => 
                    currentUser?.role === 'gerencia' || 
                    currentUser?.areaIds?.includes(area.id)
                  )
                  .map((area) => (
                    <MenuItem key={area.id} value={area.id}>
                      <Box display="flex" justifyContent="space-between" width="100%">
                        <span>{area.name}</span>
                        <Typography variant="caption" color="text.secondary">
                          Disponible: {new Intl.NumberFormat('es-CO', { 
                            style: 'currency', 
                            currency: 'COP',
                            maximumFractionDigits: 0
                          }).format(area.budget - area.spent - area.committed)}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))
                }
              </Select>
              {errors.expenseAreaId && (
                <Typography variant="caption" color="error">
                  {errors.expenseAreaId}
                </Typography>
              )}
            </FormControl>
          </Box>
        );

      case 1:
        return (
          <Box display="flex" flexDirection="column" gap={3}>
            <Typography variant="h6" color="primary.main" gutterBottom>
              Información Financiera
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
                  <DatePicker
                    label="Fecha de Vencimiento *"
                    value={formData.dueDate}
                    onChange={(date) => setFormData(prev => ({ ...prev, dueDate: date }))}
                    minDate={new Date()}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.dueDate,
                        helperText: errors.dueDate,
                      },
                    }}
                  />
                </LocalizationProvider>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Monto *"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  error={!!errors.amount}
                  helperText={errors.amount || (formData.amount && `${formatCurrency(formData.amount)}`)}
                  InputProps={{
                    startAdornment: <Typography color="text.secondary">$</Typography>,
                  }}
                />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              multiline
              rows={4}
              label="Descripción del Gasto *"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              error={!!errors.description}
              helperText={errors.description || 'Describe detalladamente el concepto del gasto'}
              placeholder="Ej: Servicios de transporte de mercancía para el mes de enero 2024"
            />
          </Box>
        );

      case 2:
        return (
          <Box display="flex" flexDirection="column" gap={3}>
            <Typography variant="h6" color="primary.main" gutterBottom>
              Configuración Avanzada
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Prioridad</InputLabel>
                  <Select
                    value={formData.priority}
                    label="Prioridad"
                    onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as InvoicePriority }))}
                  >
                    <MenuItem value="Urgente">
                      <Box display="flex" alignItems="center" gap={1}>
                        <Chip label="🔴" size="small" />
                        Urgente
                      </Box>
                    </MenuItem>
                    <MenuItem value="Importante">
                      <Box display="flex" alignItems="center" gap={1}>
                        <Chip label="🟡" size="small" />
                        Importante
                      </Box>
                    </MenuItem>
                    <MenuItem value="Pendiente">
                      <Box display="flex" alignItems="center" gap={1}>
                        <Chip label="⚪" size="small" />
                        Pendiente
                      </Box>
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Tipo de Factura</InputLabel>
                  <Select
                    value={formData.type}
                    label="Tipo de Factura"
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as InvoiceType }))}
                  >
                    <MenuItem value="Normal">Normal</MenuItem>
                    <MenuItem value="Anticipo">Anticipo</MenuItem>
                    <MenuItem value="Recarga">Recarga</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <FormControlLabel
              control={
                <Switch
                  checked={formData.isRecurring}
                  onChange={(e) => setFormData(prev => ({ ...prev, isRecurring: e.target.checked }))}
                />
              }
              label={
                <Box>
                  <Typography>Facturación Recurrente</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Se repetirá automáticamente según el período seleccionado
                  </Typography>
                </Box>
              }
            />

            {formData.isRecurring && (
              <FormControl fullWidth error={!!errors.recurrencePeriod}>
                <InputLabel>Período de Recurrencia *</InputLabel>
                <Select
                  value={formData.recurrencePeriod || ''}
                  label="Período de Recurrencia *"
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    recurrencePeriod: e.target.value as 'semanal' | 'mensual' 
                  }))}
                >
                  <MenuItem value="semanal">
                    <Box>
                      <Typography>Semanal</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Se repetirá cada 7 días
                      </Typography>
                    </Box>
                  </MenuItem>
                  <MenuItem value="mensual">
                    <Box>
                      <Typography>Mensual</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Se repetirá cada mes en la misma fecha
                      </Typography>
                    </Box>
                  </MenuItem>
                </Select>
                {errors.recurrencePeriod && (
                  <Typography variant="caption" color="error">
                    {errors.recurrencePeriod}
                  </Typography>
                )}
              </FormControl>
            )}

            {(formData.type === 'Anticipo' || formData.type === 'Recarga') && (
              <Alert severity="info" icon={<Info />}>
                <Typography variant="subtitle2" fontWeight="bold">
                  Procesamiento Especial
                </Typography>
                Las facturas de tipo {formData.type} van directamente a procesamiento 
                sin requerir aprobación de contabilidad.
              </Alert>
            )}
          </Box>
        );

      case 3:
        const selectedSupplier = mockSuppliers.find(s => s.id === formData.supplierId);
        const selectedArea = mockExpenseAreas.find(a => a.id === formData.expenseAreaId);
        
        return (
          <Box display="flex" flexDirection="column" gap={3}>
            <Typography variant="h6" color="primary.main" gutterBottom>
              Resumen y Confirmación
            </Typography>
            
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Resumen de la Cuenta por Pagar
                </Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2">
                      <strong>Número de Factura:</strong> {formData.invoiceNumber}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2">
                      <strong>Monto:</strong> {formatCurrency(formData.amount)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2">
                      <strong>Proveedor:</strong> {selectedSupplier?.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      NIT: {selectedSupplier?.nit} • {selectedSupplier?.contactEmail}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2">
                      <strong>Área de Gasto:</strong> {selectedArea?.name}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2">
                      <strong>Fecha de Vencimiento:</strong> {formData.dueDate?.toLocaleDateString('es-CO')}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2">
                      <strong>Prioridad:</strong> 
                      <Chip 
                        label={formData.priority} 
                        color={getPriorityColor(formData.priority)}
                        size="small" 
                        sx={{ ml: 1 }}
                      />
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2">
                      <strong>Tipo:</strong> 
                      <Chip 
                        label={formData.type} 
                        variant="outlined"
                        size="small" 
                        sx={{ ml: 1 }}
                      />
                    </Typography>
                  </Grid>
                </Grid>

                <Box mt={2}>
                  <Typography variant="body2">
                    <strong>Descripción:</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formData.description}
                  </Typography>
                </Box>

                {formData.isRecurring && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Esta factura se repetirá automáticamente cada {formData.recurrencePeriod}
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Box>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Archivo de la Factura
              </Typography>
              <Button
                component="label"
                variant="outlined"
                startIcon={formData.invoiceFile ? <CheckCircle /> : <CloudUpload />}
                color={formData.invoiceFile ? 'success' : 'primary'}
                fullWidth
                sx={{ 
                  py: 2,
                  borderStyle: formData.invoiceFile ? 'solid' : 'dashed',
                  borderWidth: 2,
                }}
              >
                {formData.invoiceFile ? 
                  `✓ Archivo: ${formData.invoiceFile.name}` : 
                  'Seleccionar archivo PDF de la factura'
                }
                <input
                  type="file"
                  hidden
                  accept=".pdf"
                  onChange={handleFileUpload}
                />
              </Button>
              {errors.invoiceFile && (
                <Typography variant="caption" color="error" display="block" mt={1}>
                  {errors.invoiceFile}
                </Typography>
              )}
            </Box>

            {loading && (
              <Box>
                <Typography variant="body2" gutterBottom>
                  Procesando factura... {uploadProgress}%
                </Typography>
                <LinearProgress variant="determinate" value={uploadProgress} />
              </Box>
            )}
          </Box>
        );

      default:
        return null;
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

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h5" fontWeight="bold" color="primary.main">
          Crear Nueva Cuenta por Pagar
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Complete la información de la factura paso a paso
        </Typography>
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {renderStepContent(activeStep)}
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={handleClose} disabled={loading}>
          Cancelar
        </Button>
        <Box sx={{ flex: '1 1 auto' }} />
        {activeStep !== 0 && (
          <Button onClick={handleBack} disabled={loading}>
            Anterior
          </Button>
        )}
        {activeStep === steps.length - 1 ? (
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={loading || !validateStep(activeStep)}
            sx={{ 
              backgroundColor: 'primary.main',
              px: 4
            }}
          >
            {loading ? 'Creando...' : 'Crear Cuenta por Pagar'}
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={handleNext}
            sx={{ 
              backgroundColor: 'primary.main',
              px: 3
            }}
          >
            Siguiente
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default CreateAccountModal;