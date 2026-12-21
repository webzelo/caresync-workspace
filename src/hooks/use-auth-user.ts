"use client";

import { useEffect, useState } from "react";
import { clearToken, getToken } from "@/lib/auth/token";
import {
  AUTH_CHANGED_EVENT,
  fetchCurrentUser,
  type SessionUser,
} from "@/lib/auth/session";

type AuthState = {
  user: SessionUser | null;
  loading: boolean;
};

export function useAuthUser(): AuthState {
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  useEffect(() => {
    let active = true;

    const load = async () => {
      const token = getToken();
      if (!token) {
        if (active) setState({ user: null, loading: false });
        return;
      }
      if (active) setState((current) => ({ ...current, loading: true }));
      const user = await fetchCurrentUser(token);
      if (!active) return;
      if (!user) {
        clearToken();
        setState({ user: null, loading: false });
        return;
      }
      setState({ user, loading: false });
    };

    void load();
    const handleChange = () => void load();
    window.addEventListener(AUTH_CHANGED_EVENT, handleChange);
    window.addEventListener("storage", handleChange);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, handleChange);
      window.removeEventListener("storage", handleChange);
    };
  }, []);

  return state;
}
