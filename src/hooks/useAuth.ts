import { useState, useEffect, useCallback } from 'react';

interface User {
  email: string;
  name: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('expense_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { localStorage.removeItem('expense_user'); }
    }
  }, []);

  const loginUser = useCallback((userData: User) => {
    localStorage.setItem('expense_user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('expense_user');
    setUser(null);
  }, []);

  return { user, loginUser, logout };
}
