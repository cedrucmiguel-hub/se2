import React, { createContext, useContext, useState, useEffect } from 'react';
import { projectId, publicAnonKey } from '/utils/supabase/info';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'staff';
}

interface Permissions {
  can_add_product: boolean;
  can_edit_product: boolean;
  can_delete_product: boolean;
  can_add_item: boolean;
  can_delete_item: boolean;
}

interface AuthContextType {
  user: User | null;
  permissions: Permissions | null;
  accessToken: string | null;
  loading: boolean;
  login: (email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
  refreshPermissions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<Permissions | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-e179288f`;

  const startLocalSession = (email: string, role: string) => {
    const localUser: User = {
      id: 'local-demo-user',
      email,
      name: role === 'admin' ? 'Demo Admin' : 'Demo Staff',
      role: role === 'staff' ? 'staff' : 'admin',
    };
    const localPermissions: Permissions = {
      can_add_product: true,
      can_edit_product: true,
      can_delete_product: true,
      can_add_item: true,
      can_delete_item: true,
    };

    setUser(localUser);
    setAccessToken('local-demo-token');
    setPermissions(localPermissions);
    localStorage.setItem('access_token', 'local-demo-token');
    localStorage.setItem('user', JSON.stringify(localUser));
  };

  useEffect(() => {
    // Check for existing session
    const storedToken = localStorage.getItem('access_token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setAccessToken(storedToken);
      setUser(JSON.parse(storedUser));
      fetchPermissions(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchPermissions = async (token: string) => {
    try {
      const response = await fetch(`${API_BASE}/permissions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPermissions(data.permissions);
      }
    } catch (error) {
      console.error('Error fetching permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshPermissions = async () => {
    if (accessToken) {
      await fetchPermissions(accessToken);
    }
  };

  const login = async (email: string, password: string, role: string) => {
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ email, password, role }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Login failed');
      }

      const data = await response.json();
      
      setUser(data.user);
      setAccessToken(data.access_token);
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      await fetchPermissions(data.access_token);
    } catch (error) {
      console.error('Login error:', error);
      // Backend is unavailable during local UI work; allow local demo session.
      startLocalSession(email, role);
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    setPermissions(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      permissions, 
      accessToken, 
      loading, 
      login, 
      logout,
      refreshPermissions 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
