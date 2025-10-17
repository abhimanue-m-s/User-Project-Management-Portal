import api from './config';

export const authApi = {
  login: async (credentials) => {
    try {
      const response = await api.get('/users');
      const users = response.data;
      
      const user = users.find(
        u => u.email === credentials.email && u.password === credentials.password
      );
      
      if (user) {
        const token = btoa(JSON.stringify({ 
          userId: user.id, 
          email: user.email, 
          role: user.role 
        }));
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department
        }));
        
        return { user, token };
      } else {
        throw new Error('Invalid credentials');
      }
    } catch (error) {
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    return !!token;
  }
};

