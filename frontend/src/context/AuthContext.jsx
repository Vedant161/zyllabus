import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (token) {
        try {
          // Set individual header for the initial profile fetch since interceptor might be racing
          const res = await api.get('/auth/profile', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser({ ...res.data, token });
        } catch (error) {
          console.error("Session restoration failed:", error);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
      setUser(res.data);
    }
    return res.data;
  };

  const loginWithGoogle = async (idToken) => {
    const res = await api.post('/auth/google', { idToken });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
      setUser(res.data);
    }
    return res.data;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    if (!res.data.pendingApproval && res.data.token) {
      localStorage.setItem('token', res.data.token);
      setUser(res.data);
    }
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    const res = await api.put('/auth/profile', profileData);
    const token = localStorage.getItem('token');
    setUser({ ...res.data, token });
    return res.data;
  };

  const updateUser = (data) => {
    setUser({ ...user, ...data });
  };

  return (
    <AuthContext.Provider value={{ user, login, loginWithGoogle, register, logout, loading, updateUser, updateProfile }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

