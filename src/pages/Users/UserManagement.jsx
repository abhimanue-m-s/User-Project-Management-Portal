import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const userSchema = yup.object({
  name: yup.string().required('Name is required').min(2, 'Name must be at least 2 characters'),
  email: yup.string().email('Invalid email format').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters'),
  role: yup.string().required('Role is required'),
  department: yup.string().required('Department is required'),
});

const UserManagement = () => {
  const { user: currentUser, hasRole } = useAuth();
  const { users, loading, error, fetchUsers, createUser, updateUser, deleteUser } = useApp();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    control,
  } = useForm({
    resolver: yupResolver(userSchema),
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(u => {
    if (hasRole('admin')) {
      return true; 
    }
    if (hasRole('manager')) {
      return u.department === currentUser.department || u.id === currentUser.id;
    }
    return u.id === currentUser.id;
  });

  const columns = [
    { field: 'id', headerName: 'ID', sortable: true },
    { field: 'name', headerName: 'Name', sortable: true },
    { field: 'email', headerName: 'Email', sortable: true },
    { 
      field: 'role', 
      headerName: 'Role', 
      type: 'chip',
      colorMap: {
        admin: 'error',
        manager: 'warning',
        user: 'success'
      }
    },
    { field: 'department', headerName: 'Department', sortable: true },
    { 
      field: 'createdAt', 
      headerName: 'Created', 
      type: 'date',
      sortable: true 
    },
    { 
      field: 'actions', 
      headerName: 'Actions', 
      type: 'actions' 
    },
  ];

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return '#FF3B30'; 
      case 'manager': return '#FF9500';
      case 'user': return '#34C759';
      default: return '#8E8E93';
    }
  };

  const handleOpenModal = (user = null) => {
    setEditingUser(user);
    if (user) {
      setValue('name', user.name);
      setValue('email', user.email);
      setValue('role', user.role);
      setValue('department', user.department);
      setValue('password', '');
    } else {
      reset();
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    reset();
  };

  const onSubmit = async (data) => {
    setActionLoading(true);
    
    try {
      if (editingUser) {
        const updateData = { ...data };
        if (!updateData.password) {
          delete updateData.password;
        }
        
        const result = await updateUser(editingUser.id, updateData);
        if (result.success) {
          handleCloseModal();
        }
      } else {
        const result = await createUser(data);
        if (result.success) {
          handleCloseModal();
        }
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (userToDelete) {
      setActionLoading(true);
      try {
        await deleteUser(userToDelete.id);
        setDeleteDialogOpen(false);
        setUserToDelete(null);
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const roleOptions = [
    { value: 'user', label: 'User' },
    { value: 'manager', label: 'Manager' },
    { value: 'admin', label: 'Admin' },
  ];

  const departmentOptions = [
    { value: 'IT', label: 'IT' },
    { value: 'Engineering', label: 'Engineering' },
    { value: 'Marketing', label: 'Marketing' },
    { value: 'Sales', label: 'Sales' },
    { value: 'HR', label: 'HR' },
    { value: 'Finance', label: 'Finance' },
  ];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">User Management</Typography>
        {hasRole('admin') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenModal()}
          >
            Add User
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <LoadingSpinner message="Loading users..." />
      ) : (
        <DataTable
          data={filteredUsers}
          columns={columns}
          onEdit={hasRole('admin') ? handleOpenModal : undefined}
          onDelete={hasRole('admin') ? handleDeleteClick : undefined}
          searchFields={['name', 'email', 'department']}
        />
      )}

      {/* User Form Modal */}
      <Dialog 
        open={isModalOpen} 
        onClose={handleCloseModal} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
          }
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle 
            sx={{ 
              pb: 2,
              borderBottom: '1px solid',
              borderColor: 'divider',
              fontWeight: 600,
              fontSize: '1.25rem'
            }}
          >
            {editingUser ? 'Edit User' : 'Add New User'}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <Box>
              <TextField
                fullWidth
                label="Name"
                margin="normal"
                {...register('name')}
                error={!!errors.name}
                helperText={errors.name?.message}
              />
              
              <TextField
                fullWidth
                label="Email"
                type="email"
                margin="normal"
                {...register('email')}
                error={!!errors.email}
                helperText={errors.email?.message}
              />
              
              <TextField
                fullWidth
                label="Password"
                type="password"
                margin="normal"
                {...register('password')}
                error={!!errors.password}
                helperText={errors.password?.message || (editingUser ? 'Leave empty to keep current password' : '')}
              />
              
              <Controller
                name="role"
                control={control}
                render={({ field, fieldState: { error } }) => (
                  <FormControl fullWidth margin="normal" error={!!error}>
                    <InputLabel>Role</InputLabel>
                    <Select
                      {...field}
                      label="Role"
                      value={field.value || ''}
                    >
                      {roleOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                bgcolor: getRoleColor(option.value),
                              }}
                            />
                            {option.label}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                    {error && (
                      <Box component="span" sx={{ color: 'error.main', fontSize: '0.75rem', mt: 0.5, ml: 1.75 }}>
                        {error.message}
                      </Box>
                    )}
                  </FormControl>
                )}
              />
              
              <Controller
                name="department"
                control={control}
                render={({ field, fieldState: { error } }) => (
                  <FormControl fullWidth margin="normal" error={!!error}>
                    <InputLabel>Department</InputLabel>
                    <Select
                      {...field}
                      label="Department"
                      value={field.value || ''}
                    >
                      {departmentOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {error && (
                      <Box component="span" sx={{ color: 'error.main', fontSize: '0.75rem', mt: 0.5, ml: 1.75 }}>
                        {error.message}
                      </Box>
                    )}
                  </FormControl>
                )}
              />
            </Box>
          </DialogContent>
          <DialogActions 
            sx={{ 
              pt: 2,
              borderTop: '1px solid',
              borderColor: 'divider',
              gap: 2,
              px: 3,
              pb: 3
            }}
          >
            <Button 
              onClick={handleCloseModal}
              variant="outlined"
              sx={{ 
                minWidth: 100,
                borderColor: 'grey.400',
                color: 'text.secondary'
              }}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              disabled={actionLoading}
              sx={{ 
                minWidth: 100,
                bgcolor: 'primary.main',
                '&:hover': {
                  bgcolor: 'primary.dark',
                }
              }}
            >
              {actionLoading ? 'Saving...' : (editingUser ? 'Update' : 'Create')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog 
        open={deleteDialogOpen} 
        onClose={handleDeleteCancel}
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
          }
        }}
      >
        <DialogTitle 
          sx={{ 
            fontWeight: 600,
            fontSize: '1.25rem',
            pb: 1
          }}
        >
          Delete User
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Typography>
            Are you sure you want to delete user <strong>"{userToDelete?.name}"</strong>? 
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions 
          sx={{ 
            pt: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
            gap: 2,
            px: 3,
            pb: 3
          }}
        >
          <Button 
            onClick={handleDeleteCancel}
            variant="outlined"
            sx={{ 
              minWidth: 100,
              borderColor: 'grey.400',
              color: 'text.secondary'
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            disabled={actionLoading}
            sx={{ 
              minWidth: 100,
              bgcolor: 'error.main',
              '&:hover': {
                bgcolor: 'error.dark',
              }
            }}
          >
            {actionLoading ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserManagement;

