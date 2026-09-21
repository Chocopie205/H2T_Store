import { useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService.js';
import { isUserAdmin } from '../utils/authHelpers.js';

export function useAuth() {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [token, setToken] = useState(() => authService.getToken());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleAuthChange = (e) => {
      const u = e?.detail?.user !== undefined ? e.detail.user : authService.getCurrentUser();
      setUser(u);
      setToken(authService.getToken());
    };

    const unsubscribe = authService.onAuthChange(handleAuthChange);
    window.addEventListener('h2t:auth-changed', handleAuthChange);

    if (authService.getToken() && !authService.getCurrentUser()) {
      setLoading(true);
      authService.fetchCurrentUser().finally(() => setLoading(false));
    }

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
      window.removeEventListener('h2t:auth-changed', handleAuthChange);
    };
  }, []);

  const login = useCallback(async (email, password, rememberMe) => {
    return await authService.login(email, password, rememberMe);
  }, []);

  const register = useCallback(async (data) => {
    return await authService.register(data);
  }, []);

  const logout = useCallback((redirectIfPrivate = false) => {
    authService.logout(redirectIfPrivate);
  }, []);

  const isAdmin = user ? isUserAdmin(user) : false;

  return {
    user,
    token,
    isAdmin,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    fetchCurrentUser: authService.fetchCurrentUser.bind(authService),
  };
}

export default useAuth;
