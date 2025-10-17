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
  Autocomplete,
  Grid,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';

// Validation schema
const projectSchema = yup.object({
  name: yup.string().required('Project name is required').min(3, 'Project name must be at least 3 characters'),
  description: yup.string().required('Description is required').min(10, 'Description must be at least 10 characters'),
  status: yup.string().required('Status is required'),
  priority: yup.string().required('Priority is required'),
  startDate: yup.string().required('Start date is required'),
  endDate: yup.string().required('End date is required'),
  assignedUsers: yup.array().min(1, 'At least one user must be assigned'),
});

const ProjectManagement = () => {
  const { user: currentUser, hasRole } = useAuth();
  const { 
    users, 
    projects, 
    loading, 
    error, 
    fetchUsers, 
    fetchProjects, 
    createProject, 
    updateProject, 
    deleteProject 
  } = useApp();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(projectSchema),
  });

  useEffect(() => {
    fetchUsers();
    fetchProjects();
  }, []);

  const filteredProjects = projects.filter(p => {
    if (hasRole('admin')) {
      return true;
    }
    if (hasRole('manager')) {
      const departmentUsers = users.filter(u => u.department === currentUser.department);
      return p.assignedUsers?.some(id => 
        departmentUsers.some(u => u.id === id)
      ) || p.createdBy === currentUser.id;
    }
    return p.assignedUsers?.includes(currentUser.id) || p.createdBy === currentUser.id;
  });

  const columns = [
    { field: 'id', headerName: 'ID', sortable: true },
    { field: 'name', headerName: 'Project Name', sortable: true },
    { field: 'description', headerName: 'Description' },
    { 
      field: 'status', 
      headerName: 'Status', 
      type: 'chip',
      colorMap: {
        active: 'success',
        completed: 'primary',
        planning: 'warning',
        'on-hold': 'error'
      }
    },
    { 
      field: 'priority', 
      headerName: 'Priority', 
      type: 'chip',
      colorMap: {
        high: 'error',
        medium: 'warning',
        low: 'success'
      }
    },
    { field: 'startDate', headerName: 'Start Date', type: 'date', sortable: true },
    { field: 'endDate', headerName: 'End Date', type: 'date', sortable: true },
    { 
      field: 'assignedUsers', 
      headerName: 'Assigned Users',
      renderCell: (value) => (
        <Box>
          {value?.map(userId => {
            const user = users.find(u => u.id === userId);
            return user ? (
              <Chip key={userId} label={user.name} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
            ) : null;
          })}
        </Box>
      )
    },
    { 
      field: 'actions', 
      headerName: 'Actions', 
      type: 'actions' 
    },
  ];

  const handleOpenModal = (project = null) => {
    setEditingProject(project);
    if (project) {
      setValue('name', project.name);
      setValue('description', project.description);
      setValue('status', project.status);
      setValue('priority', project.priority);
      setValue('startDate', project.startDate);
      setValue('endDate', project.endDate);
      setValue('assignedUsers', project.assignedUsers || []);
    } else {
      reset({
        status: 'planning',
        priority: 'medium',
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProject(null);
    reset();
  };

  const onSubmit = async (data) => {
    setActionLoading(true);
    
    try {
      if (editingProject) {
        const result = await updateProject(editingProject.id, data);
        if (result.success) {
          handleCloseModal();
        }
      } else {
        const result = await createProject({
          ...data,
          createdBy: currentUser.id,
        });
        if (result.success) {
          handleCloseModal();
        }
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteClick = (project) => {
    setProjectToDelete(project);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (projectToDelete) {
      setActionLoading(true);
      try {
        await deleteProject(projectToDelete.id);
        setDeleteDialogOpen(false);
        setProjectToDelete(null);
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setProjectToDelete(null);
  };

  const statusOptions = [
    { value: 'planning', label: 'Planning' },
    { value: 'active', label: 'Active' },
    { value: 'on-hold', label: 'On Hold' },
    { value: 'completed', label: 'Completed' },
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ];

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#FF3B30'; 
      case 'medium': return '#FF9500';
      case 'low': return '#34C759';
      default: return '#8E8E93';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#34C759'; 
      case 'planning': return '#007AFF';
      case 'completed': return '#8E8E93';
      case 'on-hold': return '#FF9500';
      default: return '#8E8E93';
    }
  };

  const getAvailableUsers = () => {
    if (hasRole('admin')) {
      return users;
    }
    if (hasRole('manager')) {
      return users.filter(u => u.department === currentUser.department);
    }
    return [currentUser];
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Project Management</Typography>
        {(hasRole('admin') || hasRole('manager')) && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenModal()}
          >
            Add Project
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <LoadingSpinner message="Loading projects..." />
      ) : (
        <DataTable
          data={filteredProjects}
          columns={columns}
          onEdit={(hasRole('admin') || hasRole('manager')) ? handleOpenModal : undefined}
          onDelete={(hasRole('admin') || hasRole('manager')) ? handleDeleteClick : undefined}
          searchFields={['name', 'description', 'status']}
        />
      )}

      <Dialog 
        open={isModalOpen} 
        onClose={handleCloseModal} 
        maxWidth="md" 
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
            {editingProject ? 'Edit Project' : 'Add New Project'}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Project Name"
                    margin="normal"
                    {...register('name')}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    margin="normal"
                    multiline
                    rows={3}
                    {...register('description')}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <FormControl fullWidth margin="normal" error={!!error}>
                        <InputLabel>Status</InputLabel>
                        <Select
                          {...field}
                          label="Status"
                          value={field.value || ''}
                        >
                          {statusOptions.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                              <Box display="flex" alignItems="center" gap={1}>
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    bgcolor: getStatusColor(option.value),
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
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="priority"
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <FormControl fullWidth margin="normal" error={!!error}>
                        <InputLabel>Priority</InputLabel>
                        <Select
                          {...field}
                          label="Priority"
                          value={field.value || ''}
                        >
                          {priorityOptions.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                              <Box display="flex" alignItems="center" gap={1}>
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    bgcolor: getPriorityColor(option.value),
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
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Start Date"
                    type="date"
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                    {...register('startDate')}
                    error={!!errors.startDate}
                    helperText={errors.startDate?.message}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="End Date"
                    type="date"
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                    {...register('endDate')}
                    error={!!errors.endDate}
                    helperText={errors.endDate?.message}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <Controller
                    name="assignedUsers"
                    control={control}
                    render={({ field }) => (
                      <Autocomplete
                        {...field}
                        multiple
                        options={getAvailableUsers()}
                        getOptionLabel={(option) => typeof option === 'object' ? option.name : users.find(u => u.id === option)?.name || ''}
                        value={field.value?.map(id => users.find(u => u.id === id)).filter(Boolean) || []}
                        onChange={(event, newValue) => {
                          field.onChange(newValue.map(user => user.id));
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Assigned Users"
                            margin="normal"
                            error={!!errors.assignedUsers}
                            helperText={errors.assignedUsers?.message}
                          />
                        )}
                        renderTags={(value, getTagProps) =>
                          value.map((option, index) => (
                            <Chip
                              {...getTagProps({ index })}
                              key={option.id}
                              label={option.name}
                              size="small"
                            />
                          ))
                        }
                      />
                    )}
                  />
                </Grid>
              </Grid>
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
              {actionLoading ? 'Saving...' : (editingProject ? 'Update' : 'Create')}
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
          Delete Project
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Typography>
            Are you sure you want to delete project <strong>"{projectToDelete?.name}"</strong>? 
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

export default ProjectManagement;

