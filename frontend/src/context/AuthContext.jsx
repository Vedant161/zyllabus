import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

import { API_BASE_URL } from '../config';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (token && !user) {
        try {
          const res = await axios.get(`${API_BASE_URL}/auth/profile`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser({ ...res.data, token });
        } catch (error) {
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [user]);

  const login = async (email, password) => {
    const res = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
      setUser(res.data);
    }
    return res.data;
  };

  const loginWithGoogle = async (idToken) => {
    const res = await axios.post(`${API_BASE_URL}/auth/google`, { idToken });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
      setUser(res.data);
    }
    return res.data;
  };

  const register = async (userData) => {
    const res = await axios.post(`${API_BASE_URL}/auth/register`, userData);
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
    const token = localStorage.getItem('token');
    const res = await axios.put(`${API_BASE_URL}/auth/profile`, profileData, {
      headers: { Authorization: `Bearer ${token}` }
    });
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

