import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { studentAPI } from '@/lib/api';

interface StudentAuthContextType {
  user: FirebaseUser | null;
  studentData: any | null;
  studentProfile: any | null; // Alias for studentData
  loading: boolean;
  isFirstTimeUser: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>; // Alias for logout
  logout: () => Promise<void>;
  updateStudentProfile: (data: any) => Promise<void>;
  refreshStudentData: () => Promise<void>;
  devLogin?: () => Promise<void>;
}

const StudentAuthContext = createContext<StudentAuthContextType | undefined>(undefined);

export const useStudentAuth = () => {
  const context = useContext(StudentAuthContext);
  if (!context) {
    throw new Error('useStudentAuth must be used within StudentAuthProvider');
  }
  return context;
};

interface StudentAuthProviderProps {
  children: ReactNode;
}

export const StudentAuthProvider = ({ children }: StudentAuthProviderProps) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [studentData, setStudentData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFirstTimeUser, setIsFirstTimeUser] = useState(false);
  const { toast } = useToast();

  // Check if user is first time
  const checkIfFirstTimeUser = async (uid: string) => {
    try {
      const response = await studentAPI.getProfile(uid);
      if (response.success && response.student) {
        setStudentData(response.student);
        setIsFirstTimeUser(!response.student.isProfileComplete);
        return response.student;
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        setIsFirstTimeUser(true);
        return null;
      }
      throw error;
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = result.user.email;

      // Check if email is from brainwareuniversity.ac.in
      if (!email?.endsWith('@brainwareuniversity.ac.in')) {
        await signOut(auth);
        toast({
          title: 'Invalid Email Domain',
          description: 'Please use your Brainware University email (@brainwareuniversity.ac.in)',
          variant: 'destructive',
        });
        throw new Error('Invalid email domain');
      }

      // Check if first time user
      await checkIfFirstTimeUser(result.user.uid);

      toast({
        title: 'Welcome!',
        description: isFirstTimeUser
          ? 'Please complete your profile to get started.'
          : 'Successfully signed in!',
      });
    } catch (error: any) {
      console.error('Sign-in error:', error);
      if (error.message !== 'Invalid email domain') {
        toast({
          title: 'Sign-in Failed',
          description: error.message || 'Failed to sign in with Google',
          variant: 'destructive',
        });
      }
      throw error;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setStudentData(null);
      setIsFirstTimeUser(false);
      toast({
        title: 'Signed Out',
        description: 'You have been successfully signed out.',
      });
    } catch (error: any) {
      console.error('Logout error:', error);
      toast({
        title: 'Logout Failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  // Update student profile
  const updateStudentProfile = async (data: any) => {
    try {
      if (!user) throw new Error('No user logged in');

      const response = await studentAPI.updateProfile(user.uid, data);
      if (response.success) {
        setStudentData(response.student);
        setIsFirstTimeUser(false);
        toast({
          title: 'Profile Updated',
          description: 'Your profile has been successfully updated.',
        });
      }
    } catch (error: any) {
      console.error('Profile update error:', error);
      toast({
        title: 'Update Failed',
        description: error.response?.data?.message || 'Failed to update profile',
        variant: 'destructive',
      });
      throw error;
    }
  };

  // Refresh student data
  const refreshStudentData = async () => {
    if (user) {
      await checkIfFirstTimeUser(user.uid);
    }
  };

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      try {
        if (firebaseUser) {
          // Check email domain
          if (!firebaseUser.email?.endsWith('@brainwareuniversity.ac.in')) {
            await signOut(auth);
            setUser(null);
            toast({
              title: 'Invalid Email Domain',
              description: 'Please use your Brainware University email',
              variant: 'destructive',
            });
            return;
          }

          setUser(firebaseUser);
          await checkIfFirstTimeUser(firebaseUser.uid);
        } else {
          setUser(null);
          setStudentData(null);
          setIsFirstTimeUser(false);
        }
      } catch (error) {
        console.error('Auth state change error:', error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Dev Login for testing
  const devLogin = async () => {
    const dummyUser = {
      uid: 'dev-student-123',
      email: 'test@brainwareuniversity.ac.in',
      displayName: 'Test Student',
      emailVerified: true,
      isAnonymous: false,
      metadata: {},
      providerData: [],
      refreshToken: '',
      tenantId: null,
      delete: async () => { },
      getIdToken: async () => 'dev-token',
      getIdTokenResult: async () => ({
        token: 'dev-token',
        signInProvider: 'google',
        claims: {},
        authTime: Date.now().toString(),
        issuedAtTime: Date.now().toString(),
        expirationTime: (Date.now() + 3600000).toString(),
      }),
      reload: async () => { },
      toJSON: () => ({}),
      phoneNumber: null,
      photoURL: null,
      providerId: 'firebase',
    } as unknown as FirebaseUser;

    setUser(dummyUser);
    setStudentData({
      _id: 'dev-student-123',
      firebaseUid: 'dev-student-123',
      name: 'Test Student',
      email: 'test@brainwareuniversity.ac.in',
      isProfileComplete: true,
    });
    setIsFirstTimeUser(false);

    toast({
      title: 'Dev Login',
      description: 'Logged in as Test Student',
    });
  };

  const value = {
    user,
    studentData,
    studentProfile: studentData, // Alias for compatibility
    loading,
    isFirstTimeUser,
    signInWithGoogle,
    signOut: logout, // Alias for compatibility
    logout,
    updateStudentProfile,
    refreshStudentData,
    devLogin,
  };

  return (
    <StudentAuthContext.Provider value={value}>
      {children}
    </StudentAuthContext.Provider>
  );
};
