import { auth, db } from './firebaseConfig';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  deleteUser,
  User,
  UserCredential,
  updateEmail,
  updatePassword,
  updateProfile,
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail
} from 'firebase/auth';
import { createUser } from './dbService';
import {
  doc,
  updateDoc,
  writeBatch,
  DocumentReference
} from 'firebase/firestore';

// Register a new user
export const registerUser = async (
  email: string,
  password: string,
  displayName: string
): Promise<User> => {
  try {
    const userCredential: UserCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update auth profile with displayName
    await updateProfile(userCredential.user, { displayName });
    
    // Create user in Firestore
    await createUser(displayName, email);
    
    return userCredential.user;
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
};

// Login user
export const loginUser = async (
  email: string,
  password: string
): Promise<User> => {
  try {
    const userCredential: UserCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};

// Logout user
export const logoutUser = async (): Promise<boolean> => {
  try {
    await signOut(auth);
    return true;
  } catch (error) {
    console.error('Error logging out:', error);
    return false;
  }
};

export const deleteUserAccount = async (): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('No user is currently logged in');
    }

    const userId = user.uid;

    // Delete user data from Firestore
    const batch = writeBatch(db);

    // Delete user profile
    const userRef = doc(db, 'users', userId);
    batch.delete(userRef);

    // Delete user's pet
    const petRef = doc(db, 'users', userId, 'pet', 'primary');
    batch.delete(petRef);

    // Delete user's currency data
    const currencyRef = doc(db, 'users', userId, 'currency', 'balance');
    batch.delete(currencyRef);

    await batch.commit();

    // Delete the authentication account
    await deleteUser(user);

    return true;
  } catch (error) {
    console.error('Error deleting user account:', error);
    throw error;
  }
};

// Get current user
export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};

// Update user email
export const updateUserEmail = async (newEmail: string): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('No user is currently logged in');
    }

    await updateEmail(user, newEmail);
    return true;
  } catch (error) {
    console.error('Error updating email:', error);
    throw error;
  }
};

// Update user password
export const updateUserPassword = async (newPassword: string): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('No user is currently logged in');
    }

    await updatePassword(user, newPassword);
    return true;
  } catch (error) {
    console.error('Error updating password:', error);
    throw error;
  }
};

// Update user profile (displayName)
export const updateUserProfile = async (displayName: string): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('No user is currently logged in');
    }

    // Update auth profile
    await updateProfile(user, { displayName });

    // Update in Firestore if you're storing user profiles there
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, { displayName });

    return true;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
};

// Verify current password
export const verifyCurrentPassword = async (currentPassword: string): Promise<boolean> => {
  try {
    const user = auth.currentUser;
    if (!user || !user.email) {
      throw new Error('No user is currently logged in');
    }

    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    return true;
  } catch (error) {
    console.error('Error verifying password:', error);
    return false;
  }
};

// Send password reset email
export const sendPasswordReset = async (email: string): Promise<boolean> => {
  try {
    await sendPasswordResetEmail(auth, email);
    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};