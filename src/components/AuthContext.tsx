import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../config/firebase';
import { 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  type User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export type UserRole = 'citizen' | 'official';

export interface UserState {
  uid: string;
  email: string | null;
  displayName: string | null;
}

interface AuthContextType {
  user: UserState | null;
  role: UserRole;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isMock: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserState | null>(null);
  const [role, setRole] = useState<UserRole>('citizen');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isFirebaseActive = !!auth;

  useEffect(() => {
    // 1. Firebase active flow
    if (isFirebaseActive) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
        setLoading(true);
        if (firebaseUser) {
          // Map basic user details
          const uState: UserState = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || 'Municipal Representative'
          };
          setUser(uState);

          try {
            // Check roles in Firestore
            const docRef = doc(db, 'users', firebaseUser.uid);
            const docSnap = await getDoc(docRef);
            
            if (docSnap.exists()) {
              setRole(docSnap.data().role as UserRole || 'citizen');
            } else {
              // Document doesn't exist, create it.
              // If email is official@nammaooru.demo, automatically set as official.
              const defaultRole: UserRole = firebaseUser.email === 'official@nammaooru.demo' ? 'official' : 'citizen';
              await setDoc(docRef, {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                role: defaultRole,
                createdAt: new Date().toISOString()
              });
              setRole(defaultRole);
            }
          } catch (err: any) {
            console.error("Firestore user role fetch error:", err);
            // Fallback for demo: if email matches, grant official role anyway
            const fallbackRole: UserRole = firebaseUser.email === 'official@nammaooru.demo' ? 'official' : 'citizen';
            setRole(fallbackRole);
          }
        } else {
          setUser(null);
          setRole('citizen');
        }
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      // 2. Offline Fallback Flow: Load from localStorage
      const savedMockUser = localStorage.getItem('nammaooru_mock_user');
      const savedMockRole = localStorage.getItem('nammaooru_mock_role');

      if (savedMockUser && savedMockRole) {
        try {
          setUser(JSON.parse(savedMockUser));
          setRole(savedMockRole as UserRole);
        } catch {
          localStorage.removeItem('nammaooru_mock_user');
          localStorage.removeItem('nammaooru_mock_role');
        }
      }
      setLoading(false);
    }
  }, [isFirebaseActive]);

  const login = async (email: string, password: string) => {
    setError(null);
    setLoading(true);

    try {
      if (isFirebaseActive) {
        // Real Firebase Auth login
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        // Offline demo login fallback
        // Any password works for demo purposes, as long as it matches official demo email for officials, or general signup
        const trimmedEmail = email.trim().toLowerCase();
        
        // Validation check for hackathon demo
        if (trimmedEmail === 'official@nammaooru.demo') {
          const mockUser: UserState = {
            uid: 'mock-official-uid-123',
            email: 'official@nammaooru.demo',
            displayName: 'Official Representative'
          };
          setUser(mockUser);
          setRole('official');
          localStorage.setItem('nammaooru_mock_user', JSON.stringify(mockUser));
          localStorage.setItem('nammaooru_mock_role', 'official');
        } else {
          const mockUser: UserState = {
            uid: `mock-citizen-${Date.now()}`,
            email: trimmedEmail,
            displayName: trimmedEmail.split('@')[0] || 'Citizen User'
          };
          setUser(mockUser);
          setRole('citizen');
          localStorage.setItem('nammaooru_mock_user', JSON.stringify(mockUser));
          localStorage.setItem('nammaooru_mock_role', 'citizen');
        }
      }
    } catch (err: any) {
      console.error("Login failed:", err);
      let errMsg = "Authentication failed. Please check your credentials.";
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        errMsg = "Invalid email or password.";
      } else if (err.message) {
        errMsg = err.message;
      }
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isFirebaseActive) {
        await firebaseSignOut(auth);
      } else {
        localStorage.removeItem('nammaooru_mock_user');
        localStorage.removeItem('nammaooru_mock_role');
        setUser(null);
        setRole('citizen');
      }
    } catch (err: any) {
      console.error("Logout failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, error, login, logout, isMock: !isFirebaseActive }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
