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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  Checkbox,
  ListItemText,
} from '@mui/material';
import { Add, Edit, Delete, Person } from '@mui/icons-material';
import { mockUsers, mockExpenseAreas } from '@/lib/mockData';
import { User } from '@/types/models';

const UserManagementView: React.FC = () => {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'ejecutor' as User['role'],
    areaIds: [] as string[],
  });

  const executors = users.filter(u => u.role === 'ejecutor');

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
        areaIds: user.areaIds,
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        role: 'ejecutor',
        areaIds: [],
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingUser(null);
    setFormData({ name: '', email: '', role: 'ejecutor', areaIds: [] });
  };

  const handleSave = () => {
    if (formData.name && formData.email) {
      if (editingUser) {
        // Edit existing user
        setUsers(prev => prev.map(user =>
          user.id === editingUser.id
            ? { ...user, ...formData }
            : user
        ));
      } else {
        // Add new user
        const newUser: User = {
          id: `user-${Date.now()}`,
          ...formData,
        };
        setUsers(prev => [...prev, newUser]);
      }
      handleCloseModal();
    }
  };

  const handleDelete = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'ejecutor': return 'Ejecutor de Gasto';
      case 'contabilidad': return 'Contabilidad';
      case 'tesoreria': return 'Tesorería';
      case 'gerencia': return 'Gerencia';
      default: return role;
    }
  };

  const getAreaNames = (areaIds: string[]) => {
    return areaIds.map(id => 
      mockExpenseAreas.find(area => area.id === id)?.name || 'Desconocida'
    ).join(', ');
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold" color="primary.main" gutterBottom>
          Gestión de Ejecutores de Gasto
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Administración de usuarios y asignación de áreas de responsabilidad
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
                    Total Usuarios
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="primary.main">
                    {users.length}
                  </Typography>
                </Box>
                <Person color="primary" sx={{ fontSize: 40 }} />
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
                    Ejecutores
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="success.main">
                    {executors.length}
                  </Typography>
                </Box>
                <Person color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%', borderLeft: '4px solid', borderLeftColor: 'info.main' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Con Áreas Asignadas
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="info.main">
                    {users.filter(u => u.areaIds.length > 0).length}
                  </Typography>
                </Box>
                <Person color="info" sx={{ fontSize: 40 }} />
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
                    Sin Asignación
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="warning.main">
                    {users.filter(u => u.areaIds.length === 0).length}
                  </Typography>
                </Box>
                <Person color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Users Table */}
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" fontWeight="bold">
              Lista de Usuarios
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => handleOpenModal()}
              color="primary"
            >
              Nuevo Usuario
            </Button>
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Nombre</strong></TableCell>
                  <TableCell><strong>Email</strong></TableCell>
                  <TableCell><strong>Rol</strong></TableCell>
                  <TableCell><strong>Áreas Asignadas</strong></TableCell>
                  <TableCell align="center"><strong>Estado</strong></TableCell>
                  <TableCell align="center"><strong>Acciones</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {user.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {user.email}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getRoleDisplayName(user.role)}
                        color={
                          user.role === 'gerencia' ? 'error' :
                          user.role === 'tesoreria' ? 'warning' :
                          user.role === 'contabilidad' ? 'info' : 'primary'
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {user.areaIds.length > 0 ? (
                        <Box display="flex" gap={0.5} flexWrap="wrap">
                          {user.areaIds.map(areaId => {
                            const area = mockExpenseAreas.find(a => a.id === areaId);
                            return area ? (
                              <Chip
                                key={areaId}
                                label={area.name}
                                size="small"
                                variant="outlined"
                                color="secondary"
                              />
                            ) : null;
                          })}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Sin áreas asignadas
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={user.areaIds.length > 0 ? 'Activo' : 'Sin Asignación'}
                        color={user.areaIds.length > 0 ? 'success' : 'warning'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenModal(user)}
                        color="primary"
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(user.id)}
                        color="error"
                        disabled={user.role === 'gerencia'} // Protect admin users
                      >
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={3} mt={1}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nombre Completo"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ej: Juan Pérez"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="juan.perez@empresa.com"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Rol</InputLabel>
                <Select
                  value={formData.role}
                  label="Rol"
                  onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as User['role'] }))}
                >
                  <MenuItem value="ejecutor">Ejecutor de Gasto</MenuItem>
                  <MenuItem value="contabilidad">Contabilidad</MenuItem>
                  <MenuItem value="tesoreria">Tesorería</MenuItem>
                  <MenuItem value="gerencia">Gerencia</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Áreas de Responsabilidad</InputLabel>
                <Select
                  multiple
                  value={formData.areaIds}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    areaIds: typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value 
                  }))}
                  input={<OutlinedInput label="Áreas de Responsabilidad" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => {
                        const area = mockExpenseAreas.find(a => a.id === value);
                        return (
                          <Chip key={value} label={area?.name || value} size="small" />
                        );
                      })}
                    </Box>
                  )}
                >
                  {mockExpenseAreas.map((area) => (
                    <MenuItem key={area.id} value={area.id}>
                      <Checkbox checked={formData.areaIds.indexOf(area.id) > -1} />
                      <ListItemText primary={area.name} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary">
                Los ejecutores de gasto solo podrán gestionar cuentas de las áreas que tengan asignadas.
                Los demás roles tienen acceso según sus permisos específicos.
              </Typography>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!formData.name || !formData.email}
          >
            {editingUser ? 'Guardar Cambios' : 'Crear Usuario'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UserManagementView;