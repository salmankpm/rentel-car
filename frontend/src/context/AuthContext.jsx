import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [adminToken, setAdminToken] = useState(localStorage.getItem('adminToken') || null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      // Check User token
      const storedUser = localStorage.getItem('user');
      const storedToken = localStorage.getItem('token');
      if (storedUser && storedToken) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          localStorage.removeItem('user');
        }
      }

      // Check Admin token
      const storedAdmin = localStorage.getItem('admin');
      const storedAdminToken = localStorage.getItem('adminToken');
      if (storedAdmin && storedAdminToken) {
        try {
          setAdmin(JSON.parse(storedAdmin));
        } catch (e) {
          localStorage.removeItem('admin');
        }
      }

      setIsLoading(false);
    };

    initAuth();
  }, []);

  // User Register
  const register = async (userData) => {
    const data = await authService.register(userData);
    if (data.token && data.user) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  // User Login
  const login = async (credentials) => {
    const data = await authService.login(credentials);
    if (data.token && data.user) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  // Admin Login
  const adminLogin = async (credentials) => {
    const data = await authService.adminLogin(credentials);
    if (data.token && data.admin) {
      localStorage.setItem('adminToken', data.token);
      localStorage.setItem('admin', JSON.stringify(data.admin));
      setAdminToken(data.token);
      setAdmin(data.admin);
    }
    return data;
  };

  // User Logout
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  // Admin Logout
  const adminLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    setAdminToken(null);
    setAdmin(null);
  };

  // Update Profile
  const updateProfile = async (userData) => {
    const data = await authService.updateProfile(userData);
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        token,
        adminToken,
        isAuthenticated: !!user,
        isAdminAuthenticated: !!admin,
        isLoading,
        register,
        login,
        adminLogin,
        logout,
        adminLogout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
