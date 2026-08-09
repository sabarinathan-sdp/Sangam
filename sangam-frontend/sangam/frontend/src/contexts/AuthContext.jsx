import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loginStage, setLoginStage] = useState(''); // 'connecting', 'verifying', 'establishing', 'granted'

  useEffect(() => {
    const storedAuth = localStorage.getItem('sangam_auth');
    if (storedAuth) {
      try {
        const parsedAuth = JSON.parse(storedAuth);
        setUser(parsedAuth.user);
        setIsAuthenticated(parsedAuth.isAuthenticated);
      } catch (e) {
        console.error('Failed to parse auth from localStorage');
      }
    }
    setIsLoading(false);
  }, []);

  const login = (username, password) => {
    return new Promise((resolve) => {
      setLoginStage('connecting');
      setTimeout(() => {
        setLoginStage('verifying');
        setTimeout(() => {
          setLoginStage('establishing');
          setTimeout(() => {
            setLoginStage('granted');
            const authUser = {
              name: 'Officer Priya K.',
              role: 'Ward Officer',
              ward: 'North Zone',
              avatar: null,
            };
            setUser(authUser);
            setIsAuthenticated(true);
            localStorage.setItem(
              'sangam_auth',
              JSON.stringify({ user: authUser, isAuthenticated: true })
            );
            setTimeout(() => {
              setLoginStage('');
              resolve();
            }, 500);
          }, 1000);
        }, 1000);
      }, 500);
    });
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('sangam_auth');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout, isLoading, loginStage }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
