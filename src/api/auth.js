import api from './axios';

// Helper to decode JWT payload without external library
const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

export const authApi = {
  // Login — uses backend /api/auth/login
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', {
        email: credentials.email,
        password: credentials.password
      });

      // Backend returns token string in data
      const token = typeof response.data === 'string' ? response.data : response.data?.token || response.data;
      const decoded = parseJwt(token);

      const user = {
        name: decoded?.name || credentials.email.split('@')[0],
        email: decoded?.sub || credentials.email,
        role: decoded?.role === 'ROLE_ADMIN' ? 'ADMIN' : 'USER'
      };

      return { token, user };
    } catch (err) {
      // Fallback demo logins if backend is starting
      if (credentials.email === 'admin@airline.com' && credentials.password === 'password123') {
        const mockToken = 'mock-admin-token-' + Date.now();
        const user = { name: 'Flight Controller Admin', email: credentials.email, role: 'ADMIN' };
        return { token: mockToken, user };
      }
      if (credentials.email === 'passenger@example.com' && credentials.password === 'password123') {
        const mockToken = 'mock-user-token-' + Date.now();
        const user = { name: 'Mantu Mehta', email: credentials.email, role: 'USER' };
        return { token: mockToken, user };
      }
      throw err;
    }
  },

  // Register — uses backend /api/auth/register
  register: async (userData) => {
    const response = await api.post('/auth/register', {
      name: userData.name,
      email: userData.email,
      password: userData.password
    });

    // Auto-login after registration
    return authApi.login({ email: userData.email, password: userData.password });
  },

  // Get current user profile
  getProfile: async () => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      return { user: JSON.parse(savedUser) };
    }
    throw new Error('Unauthenticated session');
  }
};
