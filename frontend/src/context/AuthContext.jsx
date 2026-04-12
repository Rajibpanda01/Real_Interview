import { createContext, useEffect, useMemo, useState } from "react";

import {
  loginUser,
  logoutUser,
  registerUser,
  fetchMe,
} from "../services/authService";
import { STORAGE_KEYS } from "../utils/constants";
import { getStoredValue, removeStoredValue, setStoredValue } from "../utils/storage";

export const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredValue(STORAGE_KEYS.authToken, ""));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    setLoading(true);
    fetchMe(token)
      .then((profile) => {
        if (active) {
          setUser(profile);
        }
      })
      .catch(() => {
        removeStoredValue(STORAGE_KEYS.authToken);
        if (active) {
          setToken("");
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      async login(payload) {
        setLoading(true);
        try {
          const result = await loginUser(payload);
          setUser(result.user);
          setToken(result.token);
          setStoredValue(STORAGE_KEYS.authToken, result.token);
          return result;
        } finally {
          setLoading(false);
        }
      },
      async register(payload, options = {}) {
        const { autoLogin = true } = options;
        setLoading(true);
        try {
          const result = await registerUser(payload);
          if (autoLogin) {
            setUser(result.user);
            setToken(result.token);
            setStoredValue(STORAGE_KEYS.authToken, result.token);
          }
          return result;
        } finally {
          setLoading(false);
        }
      },
      async logout() {
        if (token) {
          await logoutUser(token).catch(() => {});
        }
        removeStoredValue(STORAGE_KEYS.authToken);
        setToken("");
        setUser(null);
      },
    }),
    [loading, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
