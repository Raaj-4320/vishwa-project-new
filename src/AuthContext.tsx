import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { UserProfile } from './types';

interface AuthContextType {
  user: User | null | any;
  profile: UserProfile | null;
  loading: boolean;
  isAuthReady: boolean;
  refreshDemoAuth: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isAuthReady: false,
  refreshDemoAuth: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null | any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);

  const refreshDemoAuth = useCallback(() => {
    const demoLoggedIn = localStorage.getItem('isDemoLoggedIn') === 'true';
    const demoUserRaw = localStorage.getItem('demoUser');

    if (demoLoggedIn && demoUserRaw) {
      try {
        const demoUser = JSON.parse(demoUserRaw);
        setUser(demoUser);
        setProfile(demoUser as UserProfile);
        setLoading(false);
        setIsAuthReady(true);
        return true;
      } catch {
        localStorage.removeItem('demoUser');
        localStorage.removeItem('isDemoLoggedIn');
      }
    }

    return false;
  }, []);

  useEffect(() => {
    // First check demo session
    const usedDemo = refreshDemoAuth();
    if (usedDemo) return;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        const profileRef = doc(db, 'users', firebaseUser.uid);

        const unsubProfile = onSnapshot(
          profileRef,
          (docSnap) => {
            if (docSnap.exists()) {
              setProfile(docSnap.data() as UserProfile);
            } else {
              setProfile(null);
            }
            setLoading(false);
            setIsAuthReady(true);
          },
          (error) => {
            console.error('Profile listener error:', error);
            setLoading(false);
            setIsAuthReady(true);
          }
        );

        return () => unsubProfile();
      } else {
        setProfile(null);
        setLoading(false);
        setIsAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, [refreshDemoAuth]);

  useEffect(() => {
    const handler = () => {
      setLoading(true);

      const usedDemo = refreshDemoAuth();
      if (!usedDemo) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        setIsAuthReady(true);
      }
    };

    window.addEventListener('demo-auth-changed', handler);
    return () => window.removeEventListener('demo-auth-changed', handler);
  }, [refreshDemoAuth]);

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAuthReady, refreshDemoAuth }}>
      {children}
    </AuthContext.Provider>
  );
};