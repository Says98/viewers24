import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginAdminApi, verifySessionApi } from '../api/adminAuthApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token') || null);
  const [adminUser, setAdminUser] = useState(() => {
    const savedUser = localStorage.getItem('admin_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [isVerifying, setIsVerifying] = useState(true);

  const isAuthenticated = !!token;

  // Verify session on app mount
  useEffect(() => {
    const verifyToken = async () => {
      const storedToken = localStorage.getItem('admin_token');
      if (storedToken) {
        try {
          const response = await verifySessionApi(storedToken);
          setAdminUser(response.admin);
        } catch (error) {
          // Token invalid or expired
          logout();
        }
      }
      setIsVerifying(false);
    };

    verifyToken();
  }, []);

  const login = async (username, password) => {
    const data = await loginAdminApi(username, password);
    const newToken = data.token;
    const user = data.admin;

    localStorage.setItem('admin_token', newToken);
    localStorage.setItem('admin_user', JSON.stringify(user));

    setToken(newToken);
    setAdminUser(user);

    return data;
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    setToken(null);
    setAdminUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, adminUser, isAuthenticated, isVerifying, login, logout }}>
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
