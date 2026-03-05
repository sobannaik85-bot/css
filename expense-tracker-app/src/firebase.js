// Firebase Configuration for Digital Khata
// ==========================================
// Auth Methods:
// 1. Google Sign-In (REAL - Firebase)
// 2. Email + Password with verification (REAL - Firebase)
// 3. Phone OTP (Demo - simulated for Spark plan)

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDTiiP_xpaSZNSttmn1p5ozyVVhpmETmNE",
  authDomain: "digital-khata-31396.firebaseapp.com",
  projectId: "digital-khata-31396",
  storageBucket: "digital-khata-31396.firebasestorage.app",
  messagingSenderId: "197509420008",
  appId: "1:197509420008:web:057a3eac59324c016d4a5d",
  measurementId: "G-ZSW6F0S98R"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// =============================================
// 1. GOOGLE SIGN-IN (Real - Firebase)
// =============================================
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    return {
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        name: user.displayName,
        photoURL: user.photoURL,
        isNewUser: result._tokenResponse?.isNewUser || false
      }
    };
  } catch (error) {
    console.error('Google Sign-In Error:', error);
    
    let errorMessage = 'Google sign-in failed. ';
    switch (error.code) {
      case 'auth/popup-closed-by-user':
        errorMessage = 'Sign-in cancelled. Please try again.';
        break;
      case 'auth/popup-blocked':
        errorMessage = 'Popup blocked! Please allow popups for this site.';
        break;
      case 'auth/cancelled-popup-request':
        errorMessage = 'Sign-in cancelled.';
        break;
      case 'auth/network-request-failed':
        errorMessage = 'Network error. Check your internet connection.';
        break;
      default:
        errorMessage += error.message;
    }
    
    return { success: false, message: errorMessage };
  }
};

// =============================================
// 2. EMAIL + PASSWORD (Real - Firebase)
// =============================================

// Sign up with email and password
export const signUpWithEmail = async (email, password) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const user = result.user;
    
    // Send email verification
    await sendEmailVerification(user);
    
    return {
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        emailVerified: user.emailVerified
      },
      message: 'Account created! Verification email sent.'
    };
  } catch (error) {
    console.error('Email Sign-Up Error:', error);
    
    let errorMessage = 'Sign up failed. ';
    switch (error.code) {
      case 'auth/email-already-in-use':
        errorMessage = 'This email is already registered. Try logging in.';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Invalid email address.';
        break;
      case 'auth/weak-password':
        errorMessage = 'Password should be at least 6 characters.';
        break;
      default:
        errorMessage += error.message;
    }
    
    return { success: false, message: errorMessage };
  }
};

// Sign in with email and password
export const signInWithEmail = async (email, password) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    const user = result.user;
    
    return {
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        emailVerified: user.emailVerified
      }
    };
  } catch (error) {
    console.error('Email Sign-In Error:', error);
    
    let errorMessage = 'Sign in failed. ';
    switch (error.code) {
      case 'auth/user-not-found':
        errorMessage = 'No account found with this email.';
        break;
      case 'auth/wrong-password':
        errorMessage = 'Incorrect password.';
        break;
      case 'auth/invalid-credential':
        errorMessage = 'Invalid email or password.';
        break;
      case 'auth/too-many-requests':
        errorMessage = 'Too many attempts. Try again later.';
        break;
      case 'auth/user-disabled':
        errorMessage = 'This account has been disabled.';
        break;
      default:
        errorMessage += error.message;
    }
    
    return { success: false, message: errorMessage };
  }
};

// Send password reset email
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true, message: 'Password reset email sent! Check your inbox.' };
  } catch (error) {
    let errorMessage = 'Failed to send reset email. ';
    switch (error.code) {
      case 'auth/user-not-found':
        errorMessage = 'No account found with this email.';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Invalid email address.';
        break;
      default:
        errorMessage += error.message;
    }
    return { success: false, message: errorMessage };
  }
};

// =============================================
// 3. SIGN OUT (Firebase)
// =============================================
export const signOutUser = async () => {
  try {
    await auth.signOut();
    return { success: true };
  } catch (error) {
    return { success: false, message: error.message };
  }
};
