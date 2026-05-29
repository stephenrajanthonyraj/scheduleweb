// context/AuthContext.jsx
import { useEffect, useState, useCallback, useMemo, useContext } from "react";
import { authApi, formatApiError } from "../api";
import { createContext } from "react";

/* eslint-disable react-refresh/only-export-components */
export function useAuth() {
  const context = useContext(AuthCtx);
  
  // Optional: Add a safety check to ensure it's used within a provider
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  
  return context;
}


export const AuthCtx = createContext(undefined);


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

   const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data } = await authApi.me();
      setUser(data.data);
      return data.data;
    } catch {
      setUser(false);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);
 
  useEffect(() => {
    Promise.resolve().then(refresh);
  }, [refresh]);

  const login = useCallback(async (email, password) => {
    try {
      const { data } = await authApi.login({ email, password });
      setUser(data.user);
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error: formatApiError(e.response?.data?.detail) || e.message,
      };
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    try {
      const { data: meData} = await authApi.register({ name, email, password });
      setUser(meData.data);
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error: formatApiError(e.response?.data?.detail) || e.message,
      };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore network or token errors
    }
    setUser(false);
  }, []);

  // Determine if the user is authenticated
  const isAuthenticated = useMemo(() => {
    return !!user && typeof user !== "boolean";
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated,
      login,
      register,
      logout,
      refresh,
    }),
    [user, isLoading, isAuthenticated, login, register, logout, refresh]
  );

  // Wait for initial auth check
  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}