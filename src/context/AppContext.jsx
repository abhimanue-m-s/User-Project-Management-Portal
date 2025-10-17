import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { userApi } from '../api/userApi';
import { projectApi } from '../api/projectApi';

const AppContext = createContext();

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_USERS_LOADING':
      return {
        ...state,
        usersLoading: action.payload,
      };
    case 'SET_PROJECTS_LOADING':
      return {
        ...state,
        projectsLoading: action.payload,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    case 'SET_USERS':
      return {
        ...state,
        users: action.payload,
        usersLoading: false,
        error: null,
      };
    case 'ADD_USER':
      return {
        ...state,
        users: [...state.users, action.payload],
      };
    case 'UPDATE_USER':
      return {
        ...state,
        users: state.users.map(user =>
          user.id === action.payload.id ? action.payload : user
        ),
      };
    case 'DELETE_USER':
      return {
        ...state,
        users: state.users.filter(user => user.id !== action.payload),
      };
    case 'SET_PROJECTS':
      return {
        ...state,
        projects: action.payload,
        projectsLoading: false,
        error: null,
      };
    case 'ADD_PROJECT':
      return {
        ...state,
        projects: [...state.projects, action.payload],
      };
    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map(project =>
          project.id === action.payload.id ? action.payload : project
        ),
      };
    case 'DELETE_PROJECT':
      return {
        ...state,
        projects: state.projects.filter(project => project.id !== action.payload),
      };
    default:
      return state;
  }
};

const initialState = {
  users: [],
  projects: [],
  usersLoading: false,
  projectsLoading: false,
  error: null,
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const fetchUsers = useCallback(async () => {
    if (state.usersLoading) return;
    
    dispatch({ type: 'SET_USERS_LOADING', payload: true });
    try {
      const users = await userApi.getAll();
      dispatch({ type: 'SET_USERS', payload: users });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  }, [state.usersLoading]);

  const createUser = useCallback(async (userData) => {
    try {
      const newUser = await userApi.create(userData);
      dispatch({ type: 'ADD_USER', payload: newUser });
      return { success: true, data: newUser };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const updateUser = useCallback(async (id, userData) => {
    try {
      const updatedUser = await userApi.update(id, userData);
      dispatch({ type: 'UPDATE_USER', payload: updatedUser });
      return { success: true, data: updatedUser };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const deleteUser = useCallback(async (id) => {
    try {
      await userApi.delete(id);
      dispatch({ type: 'DELETE_USER', payload: id });
      return { success: true };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const fetchProjects = useCallback(async () => {
    if (state.projectsLoading) return;
    
    dispatch({ type: 'SET_PROJECTS_LOADING', payload: true });
    try {
      const projects = await projectApi.getAll();
      dispatch({ type: 'SET_PROJECTS', payload: projects });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  }, [state.projectsLoading]);

  const createProject = useCallback(async (projectData) => {
    try {
      const newProject = await projectApi.create(projectData);
      dispatch({ type: 'ADD_PROJECT', payload: newProject });
      return { success: true, data: newProject };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const updateProject = useCallback(async (id, projectData) => {
    try {
      const updatedProject = await projectApi.update(id, projectData);
      dispatch({ type: 'UPDATE_PROJECT', payload: updatedProject });
      return { success: true, data: updatedProject };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const deleteProject = useCallback(async (id) => {
    try {
      await projectApi.delete(id);
      dispatch({ type: 'DELETE_PROJECT', payload: id });
      return { success: true };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return { success: false, error: error.message };
    }
  }, []);

  const value = {
    ...state,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

