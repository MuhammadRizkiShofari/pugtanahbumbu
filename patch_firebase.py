import re

with open('src/utils/firebase.ts', 'r') as f:
    content = f.read()

# Replace caching logic with sessionStorage
old_logic = """let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }
    
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};"""

new_logic = """let isSigningIn = false;

const getCachedToken = (): string | null => {
  const token = sessionStorage.getItem('driveAccessToken');
  const expiry = sessionStorage.getItem('driveTokenExpiry');
  if (token && expiry) {
    if (new Date().getTime() < parseInt(expiry)) {
      return token;
    }
  }
  return null;
};

const setCachedToken = (token: string | null) => {
  if (token) {
    sessionStorage.setItem('driveAccessToken', token);
    // Google tokens usually expire in 3600 seconds (1 hour). We set it to 55 minutes.
    sessionStorage.setItem('driveTokenExpiry', (new Date().getTime() + 55 * 60 * 1000).toString());
  } else {
    sessionStorage.removeItem('driveAccessToken');
    sessionStorage.removeItem('driveTokenExpiry');
  }
};

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      const cachedToken = getCachedToken();
      if (cachedToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedToken);
      } else if (!isSigningIn) {
        setCachedToken(null);
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      setCachedToken(null);
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }
    
    setCachedToken(credential.accessToken);
    return { user: result.user, accessToken: credential.accessToken };
  } catch (error: any) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return getCachedToken();
};

export const logout = async () => {
  await signOut(auth);
  setCachedToken(null);
};"""

content = content.replace(old_logic, new_logic)

with open('src/utils/firebase.ts', 'w') as f:
    f.write(content)
