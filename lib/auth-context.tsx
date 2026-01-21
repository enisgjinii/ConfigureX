"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";
import { db } from "./firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { isTwoFAEnabled } from "./2fa-firestore";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ requiresTwoFA?: boolean; userId?: string; sessionToken?: string }>;
  loginWithGoogle: (subscriptionPlan?: 'basic' | 'pro' | 'business') => Promise<{ requiresTwoFA?: boolean; userId?: string; sessionToken?: string }>;
  register: (email: string, password: string, name: string) => Promise<void>;
  updateUserProfile: (name: string, photoURL?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const checkTwoFAEnabled = async (user: User): Promise<boolean> => {
    try {
      const idToken = await user.getIdToken(true);
      const response = await fetch('/api/auth/2fa-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('2FA status check failed');
      }

      const data = await response.json();
      return data?.enabled === true;
    } catch (error) {
      console.error('Server 2FA status check failed, falling back to client check:', error);
      return false;
    }
  };

  const createSessionRecord = async (authUser: User) => {
    try {
      const idToken = await authUser.getIdToken(true);
      const response = await fetch('/api/auth/sessions/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        credentials: 'include',
      });

      const data = await response.json();
      if (typeof window !== 'undefined' && data?.sessionId) {
        sessionStorage.setItem('current_session_id', data.sessionId);
      }
      return data;
    } catch (error) {
      console.error('Failed to create session record:', error);
      return null;
    }
  };

  const login = async (email: string, password: string) => {
    await setPersistence(auth, browserLocalPersistence);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    
    // Check if user has 2FA enabled
    let twoFAEnabled = await checkTwoFAEnabled(userCredential.user);
    if (!twoFAEnabled) {
      twoFAEnabled = await isTwoFAEnabled(userCredential.user.uid);
    }
    
    if (twoFAEnabled) {
      // Generate a cryptographically secure session token
      const array = new Uint8Array(32);
      crypto.getRandomValues(array);
      const sessionToken = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
      
      // Store session on server with HttpOnly cookie
      const sessionResponse = await fetch('/api/auth/init-2fa-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userCredential.user.uid, sessionToken }),
        credentials: 'include'
      });
      
      const sessionData = await sessionResponse.json();
      
      // Keep user signed in - they've already authenticated
      sessionStorage.setItem('pending_2fa', 'true');
      sessionStorage.setItem('2fa_csrf', sessionData.csrfToken || '');
      
      // Store ONLY non-sensitive user info for /2fa-verify page display
      // SessionToken stays ONLY in HttpOnly cookie (secure, not in sessionStorage)
      sessionStorage.setItem('2fa_session', JSON.stringify({
        userId: userCredential.user.uid,
        email: userCredential.user.email || 'unknown@email.com'
        // sessionToken intentionally NOT stored here - stays only in HttpOnly cookie
      }));
      
      return {
        requiresTwoFA: true,
        userId: userCredential.user.uid,
        sessionToken,
      };
    }
    
    // No 2FA - regular login flow
    return {};
  };

  // Cryptographic hash for token validation
  async function hashToken(token: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(token);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  const loginWithGoogle = async (subscriptionPlan?: 'basic' | 'pro' | 'business') => {
    await setPersistence(auth, browserLocalPersistence);
    const userCredential = await signInWithPopup(auth, googleProvider);
    
    // Ensure user profile and client record exist
    try {
      await fetch('/api/auth/ensure-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName,
          subscriptionPlan: subscriptionPlan // No default - only create if plan is provided
        }),
        credentials: 'include'
      });
    } catch (error) {
      console.error('Failed to ensure profile:', error);
    }
    
    // Check if user has 2FA enabled
    let twoFAEnabled = await checkTwoFAEnabled(userCredential.user);
    if (!twoFAEnabled) {
      twoFAEnabled = await isTwoFAEnabled(userCredential.user.uid);
    }
    
    if (twoFAEnabled) {
      // Generate a cryptographically secure session token
      const array = new Uint8Array(32);
      crypto.getRandomValues(array);
      const sessionToken = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
      
      // Store session on server with HttpOnly cookie
      const googleSessionResponse = await fetch('/api/auth/init-2fa-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userCredential.user.uid, sessionToken }),
        credentials: 'include'
      });
      
      const googleSessionData = await googleSessionResponse.json();
      
      // Keep user signed in - they've already authenticated
      sessionStorage.setItem('pending_2fa', 'true');
      sessionStorage.setItem('2fa_csrf', googleSessionData.csrfToken || '');
      
      // Store ONLY non-sensitive user info for /2fa-verify page display
      // SessionToken stays ONLY in HttpOnly cookie (secure, not in sessionStorage)
      sessionStorage.setItem('2fa_session', JSON.stringify({
        userId: userCredential.user.uid,
        email: userCredential.user.email || 'unknown@email.com'
        // sessionToken intentionally NOT stored here - stays only in HttpOnly cookie
      }));
      
      return {
        requiresTwoFA: true,
        userId: userCredential.user.uid,
        sessionToken,
      };
    }
    
    // No 2FA - regular login flow
    return {};
  };

  const register = async (email: string, password: string, name: string) => {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    await updateProfile(userCredential.user, {
      displayName: name,
    });
    // Force refresh the user object to get the updated displayName
    setUser({ ...userCredential.user });
  };

  const updateUserProfile = async (name: string, photoURL?: string) => {
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, {
        displayName: name,
        photoURL: photoURL,
      });
      setUser({ ...auth.currentUser });
    }
  };

  const logout = async () => {
    // Call logout API to clear 2FA cookies on server
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Failed to clear server-side cookies:', error);
      // Continue with client-side logout anyway
    }
    
    // Clear sessionStorage
    sessionStorage.removeItem('pending_2fa');
    sessionStorage.removeItem('2fa_csrf');
    sessionStorage.removeItem('2fa_session');
    sessionStorage.removeItem('current_session_id');
    
    // Sign out from Firebase
    await signOut(auth);
  };

  useEffect(() => {
    if (!user) return;

    const pending2FA = typeof window !== 'undefined'
      ? sessionStorage.getItem('pending_2fa') === 'true'
      : false;

    if (pending2FA) return;

    const run = async () => {
      if (typeof window !== 'undefined') {
        const existingSessionId = sessionStorage.getItem('current_session_id');
        if (existingSessionId) return;
      }

      await createSessionRecord(user);
    };

    run();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    if (typeof window === 'undefined') return;
    const sessionId = sessionStorage.getItem('current_session_id');
    if (!sessionId) return;

    const sessionRef = doc(db, 'user_sessions', sessionId);
    const unsubscribe = onSnapshot(
      sessionRef,
      (snapshot) => {
        const data = snapshot.data();
        if (!snapshot.exists() || data?.status !== 'active') {
          logout();
        }
      },
      (error) => {
        console.error('Session listener error:', error);
      }
    );

    return () => unsubscribe();
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        loginWithGoogle,
        register,
        updateUserProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
