import React, { createContext, useState, useCallback } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const setAuthData = useCallback((userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setError(null);
  }, []);

  const clearAuthData = useCallback(() => {
    setUser(null);
    setToken(null);
  }, []);

  const setAuthError = useCallback((errorMsg) => {
    setError(errorMsg);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        error,
        setAuthData,
        clearAuthData,
        setAuthError,
        setIsLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
