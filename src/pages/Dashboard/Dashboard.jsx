import React, { useEffect, useMemo } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Paper,
  Avatar,
  IconButton,
} from '@mui/material';
import {
  People as PeopleIcon,
  Work as WorkIcon,
  CheckCircle as CheckCircleIcon,
  TrendingUp as TrendingUpIcon,
  Assignment as AssignmentIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const { users, projects, usersLoading, projectsLoading, fetchUsers, fetchProjects } = useApp();

  useEffect(() => {
    if (hasRole('admin') || hasRole('manager')) {
      fetchUsers();
      fetchProjects();
    } else {
      fetchProjects();
    }
  }, []);

  const stats = useMemo(() => {
    let filteredUsers = users;
    let filteredProjects = projects;
    
    if (hasRole('user')) {
      filteredUsers = users.filter(u => u.id === user.id);
      filteredProjects = projects.filter(p => 
        p.assignedUsers?.includes(user.id) || p.createdBy === user.id
      );
    } else if (hasRole('manager')) {
      filteredUsers = users.filter(u => u.department === user.department);
      filteredProjects = projects.filter(p => 
        p.assignedUsers?.some(id => 
          filteredUsers.some(u => u.id === id)
        ) || p.createdBy === user.id
      );
    }

    return {
      totalUsers: filteredUsers.length,
      totalProjects: filteredProjects.length,
      activeProjects: filteredProjects.filter(p => p.status === 'active').length,
      completedProjects: filteredProjects.filter(p => p.status === 'completed').length,
    };
  }, [users, projects, user, hasRole]);

  const recentProjects = useMemo(() => {
    let filteredProjects = projects;
    
    if (hasRole('user')) {
      filteredProjects = projects.filter(p => 
        p.assignedUsers?.includes(user.id) || p.createdBy === user.id
      );
    } else if (hasRole('manager')) {
      const departmentUsers = users.filter(u => u.department === user.department);
      filteredProjects = projects.filter(p => 
        p.assignedUsers?.some(id => 
          departmentUsers.some(u => u.id === id)
        ) || p.createdBy === user.id
      );
    }

    return filteredProjects
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [users, projects, user, hasRole]);

  const projectStatusData = useMemo(() => {
    let filteredProjects = projects;
    
    if (hasRole('user')) {
      filteredProjects = projects.filter(p => 
        p.assignedUsers?.includes(user.id) || p.createdBy === user.id
      );
    } else if (hasRole('manager')) {
      const departmentUsers = users.filter(u => u.department === user.department);
      filteredProjects = projects.filter(p => 
        p.assignedUsers?.some(id => 
          departmentUsers.some(u => u.id === id)
        ) || p.createdBy === user.id
      );
    }

    const statusCounts = filteredProjects.reduce((acc, project) => {
      acc[project.status] = (acc[project.status] || 0) + 1;
      return acc;
    }, {});

    const total = filteredProjects.length;
    
    return Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    }));
  }, [users, projects, user, hasRole]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'completed': return 'primary';
      case 'planning': return 'warning';
      case 'on-hold': return 'error';
      default: return 'default';
    }
  };

  if (usersLoading || projectsLoading) {
    return <LoadingSpinner message="Loading dashboard..." />;
  }

  return (
    <Box sx={{ width: '100%', maxWidth: '100%' }}>
      <Paper 
        elevation={0} 
        sx={{ 
          mb: 4, 
          p: 3, 
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Welcome back, {user.name}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Here's your workspace overview
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar 
              sx={{ 
                width: 40, 
                height: 40, 
                bgcolor: 'primary.main',
                fontSize: '0.875rem',
                fontWeight: 600
              }}
            >
              {user.name.charAt(0).toUpperCase()}
            </Avatar>
          </Box>
        </Box>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              height: 120,
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': {
                elevation: 2,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              }
            }}
          >
            <CardContent sx={{ p: 3, height: '100%' }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" height="100%">
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Total Users
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main', mt: 1 }}>
                    {stats.totalUsers}
                  </Typography>
                </Box>
                <Box 
                  sx={{ 
                    width: 48, 
                    height: 48, 
                    borderRadius: 2,
                    bgcolor: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <PeopleIcon sx={{ fontSize: 24, color: 'white' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              height: 120,
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': {
                elevation: 2,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              }
            }}
          >
            <CardContent sx={{ p: 3, height: '100%' }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" height="100%">
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Total Projects
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main', mt: 1 }}>
                    {stats.totalProjects}
                  </Typography>
                </Box>
                <Box 
                  sx={{ 
                    width: 48, 
                    height: 48, 
                    borderRadius: 2,
                    bgcolor: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <WorkIcon sx={{ fontSize: 24, color: 'white' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              height: 120,
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': {
                elevation: 2,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              }
            }}
          >
            <CardContent sx={{ p: 3, height: '100%' }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" height="100%">
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Active Projects
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main', mt: 1 }}>
                    {stats.activeProjects}
                  </Typography>
                </Box>
                <Box 
                  sx={{ 
                    width: 48, 
                    height: 48, 
                    borderRadius: 2,
                    bgcolor: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <TrendingUpIcon sx={{ fontSize: 24, color: 'white' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              height: 120,
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': {
                elevation: 2,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              }
            }}
          >
            <CardContent sx={{ p: 3, height: '100%' }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" height="100%">
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Completed
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main', mt: 1 }}>
                    {stats.completedProjects}
                  </Typography>
                </Box>
                <Box 
                  sx={{ 
                    width: 48, 
                    height: 48, 
                    borderRadius: 2,
                    bgcolor: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 24, color: 'white' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Card 
            elevation={0}
            sx={{ 
              border: '1px solid',
              borderColor: 'divider',
              height: '100%'
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Project Status Overview
              </Typography>
              <Box  display="flex" 
                      flexDirection="row" 
                      justifyContent="space-between"
                      gap={5} >
                {projectStatusData.map((item) => (
                  <Box key={item.status} sx={{ mb: 3 }}>
                    <Box 
                      display="flex" 
                      flexDirection="row" 
                      justifyContent="space-between" 
                      alignItems="center" 
                      mb={1}
                    >
                      <Typography variant="body2" sx={{ textTransform: 'capitalize', fontWeight: 500 }}>
                        {item.status}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.count} ({item.percentage.toFixed(1)}%)
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={item.percentage}
                      sx={{ 
                        height: 6, 
                        borderRadius: 3,
                        bgcolor: 'grey.100',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: 'primary.main',
                          borderRadius: 3,
                        }
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Card 
            elevation={0}
            sx={{ 
              border: '1px solid',
              borderColor: 'divider',
              height: '100%'
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Recent Projects
              </Typography>
              <List sx={{ maxHeight: 300, overflow: 'auto', p: 0 }}>
                {recentProjects.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                    No recent projects
                  </Typography>
                ) : (
                  recentProjects.map((project, index) => (
                    <React.Fragment key={project.id}>
                      <ListItem 
                        disablePadding 
                        sx={{ 
                          py: 2,
                          '&:hover': {
                            bgcolor: 'grey.50',
                            borderRadius: 1,
                          }
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <AssignmentIcon sx={{ color: 'primary.main', fontSize: 20 }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {project.name}
                            </Typography>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                {project.description}
                              </Typography>
                              <Box sx={{ mt: 1.5, display: 'flex', gap: 1 }}>
                                <Chip
                                  label={project.status}
                                  size="small"
                                  variant="outlined"
                                  sx={{ 
                                    fontSize: '0.75rem',
                                    height: 24,
                                    borderColor: 'primary.main',
                                    color: 'primary.main'
                                  }}
                                />
                                <Chip
                                  label={project.priority}
                                  size="small"
                                  variant="outlined"
                                  sx={{ 
                                    fontSize: '0.75rem',
                                    height: 24,
                                    borderColor: 'grey.400',
                                    color: 'text.secondary'
                                  }}
                                />
                              </Box>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < recentProjects.length - 1 && (
                        <Divider sx={{ mx: 2 }} />
                      )}
                    </React.Fragment>
                  ))
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card 
            elevation={0}
            sx={{ 
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Quick Actions
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={2}>
                {hasRole('admin') && (
                  <>
                    <Chip
                      icon={<PeopleIcon sx={{ fontSize: 18 }} />}
                      label="Manage Users"
                      clickable
                      variant="outlined"
                      sx={{ 
                        borderColor: 'primary.main',
                        color: 'primary.main',
                        '&:hover': {
                          bgcolor: 'primary.main',
                          color: 'white',
                        }
                      }}
                      onClick={() => navigate("/users")}
                    />
                    <Chip
                      icon={<WorkIcon sx={{ fontSize: 18 }} />}
                      label="Manage Projects"
                      clickable
                      variant="outlined"
                      sx={{ 
                        borderColor: 'primary.main',
                        color: 'primary.main',
                        '&:hover': {
                          bgcolor: 'primary.main',
                          color: 'white',
                        }
                      }}
                      onClick={() => navigate("/projects")}
                    />
                  </>
                )}
                {hasRole('manager') && (
                  <>
                    <Chip
                      icon={<PeopleIcon sx={{ fontSize: 18 }} />}
                      label="View Team"
                      clickable
                      variant="outlined"
                      sx={{ 
                        borderColor: 'primary.main',
                        color: 'primary.main',
                        '&:hover': {
                          bgcolor: 'primary.main',
                          color: 'white',
                        }
                      }}
                      onClick={() => navigate("/users")}
                    />
                    <Chip
                      icon={<WorkIcon sx={{ fontSize: 18 }} />}
                      label="View Projects"
                      clickable
                      variant="outlined"
                      sx={{ 
                        borderColor: 'primary.main',
                        color: 'primary.main',
                        '&:hover': {
                          bgcolor: 'primary.main',
                          color: 'white',
                        }
                      }}
                      onClick={() => navigate("/projects")}
                    />
                  </>
                )}
                <Chip
                  label="View Profile"
                  clickable
                  variant="outlined"
                  sx={{ 
                    borderColor: 'grey.400',
                    color: 'text.secondary',
                    '&:hover': {
                      bgcolor: 'grey.100',
                      borderColor: 'grey.600',
                    }
                  }}
                  onClick={() => navigate("/profile")}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;

