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
  LinearProgress,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import { CloudUpload, CheckCircle, Error } from '@mui/icons-material';
import { PayableAccount } from '@/types/models';
import { mockSuppliers } from '@/lib/mockData';

interface ReceiptUploadModalProps {
  open: boolean;
  onClose: () => void;
  account: PayableAccount | null;
  onUpload: (accountId: string, receiptUrl: string) => void;
}

const ReceiptUploadModal: React.FC<ReceiptUploadModalProps> = ({
  open,
  onClose,
  account,
  onUpload,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploaded, setUploaded] = useState(false);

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

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setUploaded(false);
    }
  };

  const handleUpload = async () => {
    if (!file || !account) return;

    setUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          setUploaded(true);
          onUpload(account.id, `/comprobantes/${account.invoiceNumber}.pdf`);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleClose = () => {
    setFile(null);
    setUploading(false);
    setUploadProgress(0);
    setUploaded(false);
    onClose();
  };

  if (!account) return null;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h5" fontWeight="bold">
          Subir Comprobante de Pago
        </Typography>
      </DialogTitle>
      
      <DialogContent>
        <Box mb={3}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Detalles de la Factura
              </Typography>
              <Typography><strong>Número:</strong> {account.invoiceNumber}</Typography>
              <Typography><strong>Proveedor:</strong> {getSupplierName(account.supplierId)}</Typography>
              <Typography><strong>Monto:</strong> {formatCurrency(account.amount)}</Typography>
              <Typography><strong>Vencimiento:</strong> {new Date(account.dueDate).toLocaleDateString('es-CO')}</Typography>
            </CardContent>
          </Card>
        </Box>

        {!uploaded ? (
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Seleccionar Comprobante
            </Typography>
            <Button
              component="label"
              variant="outlined"
              startIcon={<CloudUpload />}
              fullWidth
              sx={{ 
                py: 3, 
                borderStyle: 'dashed',
                borderWidth: 2,
                '&:hover': {
                  borderStyle: 'dashed',
                  borderWidth: 2,
                }
              }}
            >
              {file ? `Archivo: ${file.name}` : 'Seleccionar archivo PDF o imagen'}
              <input
                type="file"
                hidden
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileSelect}
              />
            </Button>

            {file && (
              <Alert severity="info" sx={{ mt: 2 }}>
                Archivo seleccionado: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </Alert>
            )}

            {uploading && (
              <Box mt={2}>
                <Typography variant="body2" gutterBottom>
                  Subiendo comprobante... {uploadProgress}%
                </Typography>
                <LinearProgress variant="determinate" value={uploadProgress} />
              </Box>
            )}
          </Box>
        ) : (
          <Alert 
            severity="success" 
            icon={<CheckCircle />}
            sx={{ mb: 2 }}
          >
            <Typography variant="subtitle1" fontWeight="bold">
              ¡Comprobante subido exitosamente!
            </Typography>
            <Typography variant="body2">
              El comprobante ha sido procesado y la factura ha sido marcada como descargada.
            </Typography>
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={handleClose} disabled={uploading}>
          {uploaded ? 'Cerrar' : 'Cancelar'}
        </Button>
        {!uploaded && (
          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={!file || uploading}
            sx={{ backgroundColor: 'primary.main' }}
          >
            {uploading ? 'Subiendo...' : 'Subir Comprobante'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ReceiptUploadModal;