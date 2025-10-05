import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut, User, signInWithPopup, fetchSignInMethodsForEmail } from "firebase/auth";
import { auth, db, googleProvider } from "../backend/firebase";
import { get, onValue, ref, set, update } from "firebase/database";

type Role = "user" | "owner";

interface AppUserProfile {
  uid: string;
  email: string | null;
  role: Role;
  ownerType?: string | null;
  phone?: string | null;
}

interface AuthContextState {
  firebaseUser: User | null;
  profile: AppUserProfile | null;
  loading: boolean;
  registerWithEmail: (args: { email: string; password: string; role: Role; ownerType?: string | null; phone?: string | null; }) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (options?: { role?: Role; ownerType?: string | null; phone?: string | null; }) => Promise<void>;
  signOutUser: () => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  checkEmailExists: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextState | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }
      const profileRef = ref(db, `users/${user.uid}/profile`);
      onValue(profileRef, (snap) => {
        const data = snap.val();
        setProfile(
          data
            ? { ...data, uid: user.uid, email: user.email ?? null }
            : { uid: user.uid, email: user.email ?? null, role: "user" }
        );
        setLoading(false);
      }, () => setLoading(false));
    });
    return () => unsub();
  }, []);

  const registerWithEmail: AuthContextState["registerWithEmail"] = async ({ email, password, role, ownerType, phone }) => {
    const { createUserWithEmailAndPassword } = await import("firebase/auth");
    const sanitizePhone = (p?: string | null) => (p ? p.replace(/\D/g, "") : "");
    const normalizedPhone = sanitizePhone(phone);
    if (normalizedPhone) {
      const existing = await get(ref(db, `phoneIndex/${normalizedPhone}`));
      if (existing.exists()) {
        const err: any = new Error("Phone already in use");
        err.code = "auth/phone-already-in-use";
        throw err;
      }
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profileData: AppUserProfile = {
      uid: cred.user.uid,
      email: cred.user.email,
      role,
      ownerType: ownerType ?? null,
      phone: phone ?? null,
    };
    await set(ref(db, `users/${cred.user.uid}/profile`), profileData);
    if (normalizedPhone) {
      await set(ref(db, `phoneIndex/${normalizedPhone}`), cred.user.uid);
    }
  };

  const signInWithEmail: AuthContextState["signInWithEmail"] = async (email, password) => {
    const { signInWithEmailAndPassword } = await import("firebase/auth");
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signInWithGoogle: AuthContextState["signInWithGoogle"] = async (options) => {
    const cred = await signInWithPopup(auth, googleProvider);
    // If profile does not exist yet, create one. Use provided defaults if role passed.
    const profileRef = ref(db, `users/${cred.user.uid}/profile`);
    const fallbackRole: Role = options?.role ?? "user";
    const sanitizePhone = (p?: string | null) => (p ? p.replace(/\D/g, "") : "");
    const normalizedPhone = sanitizePhone(options?.phone ?? cred.user.phoneNumber ?? null);
    if (normalizedPhone) {
      const existing = await get(ref(db, `phoneIndex/${normalizedPhone}`));
      if (existing.exists() && existing.val() !== cred.user.uid) {
        const err: any = new Error("Phone already in use");
        err.code = "auth/phone-already-in-use";
        throw err;
      }
    }
    const initialProfile: AppUserProfile = {
      uid: cred.user.uid,
      email: cred.user.email,
      role: fallbackRole,
      ownerType: options?.ownerType ?? null,
      phone: options?.phone ?? cred.user.phoneNumber ?? null,
    };
    await update(profileRef, initialProfile);
    if (normalizedPhone) {
      await set(ref(db, `phoneIndex/${normalizedPhone}`), cred.user.uid);
    }
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  const updatePasswordFn: AuthContextState["updatePassword"] = async (newPassword) => {
    if (!auth.currentUser) throw new Error("Not signed in");
    const { updatePassword } = await import("firebase/auth");
    await updatePassword(auth.currentUser, newPassword);
  };

  const sendPasswordResetFn: AuthContextState["sendPasswordReset"] = async (email) => {
    const { sendPasswordResetEmail } = await import("firebase/auth");
    await sendPasswordResetEmail(auth, email);
  };

  const deleteAccountFn: AuthContextState["deleteAccount"] = async () => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const { deleteUser } = await import("firebase/auth");
    await deleteUser(auth.currentUser);
    // Optionally clean minimal user data
    await update(ref(db, `users/${uid}`), {});
  };

  const checkEmailExists: AuthContextState["checkEmailExists"] = async (email: string) => {
    const methods = await fetchSignInMethodsForEmail(auth, email);
    return methods && methods.length > 0;
  };

  const value = useMemo<AuthContextState>(() => ({
    firebaseUser,
    profile,
    loading,
    registerWithEmail,
    signInWithEmail,
    signOutUser,
    signInWithGoogle,
    updatePassword: updatePasswordFn,
    sendPasswordReset: sendPasswordResetFn,
    deleteAccount: deleteAccountFn,
    checkEmailExists,
  }), [firebaseUser, profile, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextState => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};


