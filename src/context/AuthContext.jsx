import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { useToast } from './ToastContext.jsx';

const EMPTY_FAVOURITES = { placeIds: [], businessIds: [] };
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [favouriteIds, setFavouriteIds] = useState(EMPTY_FAVOURITES);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api('/auth/me');
      setUser(data.user);
      setAdmin(data.admin);
      setFavouriteIds(data.favouriteIds || EMPTY_FAVOURITES);
      return data;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await api('/auth/me');
        if (!active) return;
        setUser(data.user);
        setAdmin(data.admin);
        setFavouriteIds(data.favouriteIds || EMPTY_FAVOURITES);
      } catch {
        /* stay logged out if the initial check fails */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    setUser(data.user);
    setFavouriteIds(data.favouriteIds || EMPTY_FAVOURITES);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await api('/auth/register', { method: 'POST', body: payload });
    setUser(data.user);
    setFavouriteIds(data.favouriteIds || EMPTY_FAVOURITES);
    return data;
  }, []);

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
    setFavouriteIds(EMPTY_FAVOURITES);
  }, []);

  const adminLogin = useCallback(async (email, password) => {
    const data = await api('/admin/login', { method: 'POST', body: { email, password } });
    setAdmin(data.admin);
    return data;
  }, []);

  const adminLogout = useCallback(async () => {
    try {
      await api('/admin/logout', { method: 'POST' });
    } finally {
      setAdmin(null);
    }
  }, []);

  const isFavourite = useCallback(
    (type, id) => {
      const key = type === 'place' ? 'placeIds' : 'businessIds';
      return favouriteIds[key].includes(id);
    },
    [favouriteIds]
  );

  const toggleFavourite = useCallback(
    async (type, id) => {
      if (!user) return { needsLogin: true };
      const key = type === 'place' ? 'placeIds' : 'businessIds';
      const endpoint = type === 'place' ? 'places' : 'businesses';
      const wasSaved = favouriteIds[key].includes(id);
      try {
        const data = await api(`/favourites/${endpoint}/${id}`, {
          method: wasSaved ? 'DELETE' : 'POST',
        });
        setFavouriteIds((current) => {
          const list = current[key];
          return {
            ...current,
            [key]: wasSaved ? list.filter((item) => item !== id) : [...new Set([...list, id])],
          };
        });
        toast(data.message, 'success');
        return { saved: !wasSaved };
      } catch (error) {
        if (error.status === 401) {
          setUser(null);
          setFavouriteIds(EMPTY_FAVOURITES);
        }
        toast(error.message, 'error');
        return null;
      }
    },
    [favouriteIds, toast, user]
  );

  const value = useMemo(
    () => ({
      user,
      admin,
      loading,
      favouriteIds,
      login,
      register,
      logout,
      adminLogin,
      adminLogout,
      isFavourite,
      toggleFavourite,
      refresh,
    }),
    [
      user,
      admin,
      loading,
      favouriteIds,
      login,
      register,
      logout,
      adminLogin,
      adminLogout,
      isFavourite,
      toggleFavourite,
      refresh,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
