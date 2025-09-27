
'use client';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User,
} from 'firebase/auth';
import { app } from './firebase';
import type { SignUpForm, SignInForm } from '@/types';

const auth = getAuth(app);

export const signUp = async (data: SignUpForm) => {
  const { user } = await createUserWithEmailAndPassword(
    auth,
    data.email,
    data.password
  );
  await updateProfile(user, { displayName: data.fullName });
  return user;
};

export const signIn = async (data: SignInForm) => {
  const { user } = await signInWithEmailAndPassword(
    auth,
    data.email,
    data.password
  );
  return user;
};

export const logOut = () => {
  return signOut(auth);
};

export const onAuthStateChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

export { auth };
