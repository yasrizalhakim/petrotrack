import React, {createContext, useContext, useState, useEffect} from 'react';
import * as Keychain from 'react-native-keychain';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({children}) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on app launch
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const credentials = await Keychain.getGenericPassword({service: 'petrotrack'});
        if (credentials) {
          const {data} = await api.get('/auth/me');
          setUser(data.user);
        }
      } catch {
        await Keychain.resetGenericPassword({service: 'petrotrack'});
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = async (email, password) => {
    const {data} = await api.post('/auth/login', {email, password});
    // Store token securely in Android Keystore / iOS Keychain
    await Keychain.setGenericPassword('token', data.token, {service: 'petrotrack'});
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await Keychain.resetGenericPassword({service: 'petrotrack'});
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{user, loading, login, logout}}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
