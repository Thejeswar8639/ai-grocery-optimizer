import React, { createContext, useState, useContext, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);

  useEffect(() => {
  if (token) {
    try {
      const decoded = jwtDecode(token);
      setUser({ id: decoded.sub, role: decoded.role });
      localStorage.setItem('token', token);
    } catch (e) {
      logout();
    }
  } else {
    setUser(null);
    localStorage.removeItem('token');
  }
}, [token]);
  const login = async (email, password) => {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const response = await fetch('http://localhost:8000/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString()
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'Login failed');
    }

    const data = await response.json();
    setToken(data.access_token);
    return true;
  };

  const logout = () => {
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
