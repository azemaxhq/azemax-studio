import React, { createContext, useContext, useState, useEffect, useCallback, useRef, memo, type ReactNode } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { API_BASE, ApiError } from '../utils/apiClient';
import { setCurrentUserId } from '../utils/userStorage';
import { resetAccountSyncStatus } from '../core/sync/syncStatus';
import { authHeaders, setIdToken, clearIdToken, authFailureMessage } from '../utils/authToken';
import {
    isFirebaseClientConfigured,
    getFirebaseAuth,
    subscribeToAuthState,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordReset,
    resendVerificationEmail,
    reloadFirebaseUser,
    signOutFirebase,
    mapFirebaseError,
    checkRedirectAuth,
} from '../core/auth/firebase';

/**
 * Honest, actionable message shown when the deployment has no Firebase client
 * configuration. Fail closed: the auth forms still render (so input validation
 * stays testable), but every credential operation reports this instead of
 * pretending to succeed.
 */
export const FIREBASE_NOT_CONFIGURED_MESSAGE =
    'Firebase Authentication is not configured on this deployment. Set VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID, then redeploy.';

export interface AuthUser {
    id: string;
    email: string;
    displayName: string | null;
    photoUrl?: string | null;
    emailVerified: boolean;
    provider?: string;
    firebaseUid?: string | null;
    createdAt: string;
    lastLoginAt?: string;
}

export type AuthStatus = 'initializing' | 'authenticated' | 'unauthenticated' | 'verification-required' | 'error';

/**
 * Outcome of a credential operation. `status` is the state the auth context
 * settled into, so callers can route the user correctly (e.g. an email/password
 * sign-in that lands in `verification-required` goes to the verification pane
 * instead of the workspace).
 */
export interface AuthResult {
    ok: boolean;
    status: AuthStatus;
}

interface AuthContextValue {
    user: AuthUser | null;
    firebaseUser: FirebaseUser | null;
    status: AuthStatus;
    loading: boolean;
    error: string | null;
    isFirebaseConfigured: boolean;
    login: (email: string, password: string) => Promise<AuthResult>;
    signup: (email: string, password: string, displayName?: string) => Promise<AuthResult>;
    loginWithGoogle: () => Promise<AuthResult>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
    sendPasswordResetEmail: (email: string) => Promise<void>;
    resendVerification: () => Promise<void>;
    checkVerification: () => Promise<boolean>;
    clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Use the same local storage namespace for an account in every environment. */
function withStableStorageId(profile: AuthUser, user: FirebaseUser): AuthUser {
    return { ...profile, id: user.uid, firebaseUid: user.uid };
}

async function request<T>(path: string, body?: unknown): Promise<T> {
    let res: Response;
    try {
        res = await fetch(`${API_BASE}${path}`, {
            method: 'POST',
            credentials: 'include',
            signal: AbortSignal.timeout(20_000),
            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new ApiError(authFailureMessage({ networkError: true }), 0);
    }

    const contentType = res.headers?.get?.('content-type') ?? null;
    const text = await res.text().catch(() => '');
    let data: Record<string, unknown> = {};
    try {
        data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
        throw new ApiError(
            authFailureMessage({ contentType, status: res.status, apiBase: API_BASE }),
            res.status,
        );
    }

    if (!res.ok) {
        const bodyError = typeof data?.error === 'string' ? data.error : null;
        throw new ApiError(
            authFailureMessage({ contentType, status: res.status, bodyError, apiBase: API_BASE }),
            res.status,
        );
    }
    return data as T;
}

export const AuthProvider: React.FC<{ children: ReactNode }> = memo(({ children }) => {
    const hasFirebase = isFirebaseClientConfigured();

    const [user, setUser] = useState<AuthUser | null>(null);
    const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<AuthStatus>('initializing');
    const [error, setError] = useState<string | null>(null);
    // Guards against duplicate provider operations (double-click / double
    // submit) — a second call while one is in flight is a no-op.
    const authOpRef = useRef(false);

    const applySignedOut = useCallback(() => {
        setUser(null);
        setFirebaseUser(null);
        setStatus('unauthenticated');
        setCurrentUserId(null);
        clearIdToken();
        resetAccountSyncStatus();
    }, []);

    const pendingSync = useRef<{ token: string; result: Promise<{ user: AuthUser }> } | null>(null);
    const recovery = useRef<Promise<void> | null>(null);

    // Firebase establishes identity. The Studio API must also accept the session
    // before the editor mounts and starts making account requests.
    const completeSession = useCallback(async (fbUser: FirebaseUser, forceRefresh = false): Promise<AuthStatus> => {
        const isCurrent = () => getFirebaseAuth()?.currentUser?.uid === fbUser.uid;
        let sync: typeof pendingSync.current = null;
        try {
            const token = await fbUser.getIdToken(forceRefresh);
            if (!isCurrent()) return 'unauthenticated';
            setFirebaseUser(fbUser);

            sync = pendingSync.current;
            if (sync?.token !== token) {
                sync = { token, result: request<{ user: AuthUser }>('/auth/sync', { idToken: token }) };
                pendingSync.current = sync;
            }
            const data = await sync.result;
            if (!isCurrent() || pendingSync.current !== sync) return 'unauthenticated';
            if (!data.user) throw new Error('Studio could not load your account. Please retry.');

            const profile = withStableStorageId(data.user, fbUser);
            const nextStatus = profile.emailVerified ? 'authenticated' : 'verification-required';
            setIdToken(token);
            setUser(profile);
            setCurrentUserId(profile.id);
            setError(null);
            setStatus(nextStatus);
            return nextStatus;
        } catch (err) {
            if (!isCurrent() || (sync && pendingSync.current !== sync)) return 'unauthenticated';
            clearIdToken();
            setFirebaseUser(fbUser);
            setUser(null);
            setCurrentUserId(null);
            setError(mapFirebaseError(err));
            setStatus('error');
            return 'error';
        }
    }, []);

    const refresh = useCallback(async () => {
        if (recovery.current) return recovery.current;
        const activeUser = getFirebaseAuth()?.currentUser;
        if (!activeUser) {
            if (hasFirebase && !getFirebaseAuth()) {
                setError('Firebase Authentication failed to initialize. Reload this page to retry.');
                setStatus('error');
            } else {
                applySignedOut();
            }
            return;
        }

        setLoading(true);
        pendingSync.current = null;
        const attempt = completeSession(activeUser, true).then(() => {}).finally(() => {
            recovery.current = null;
            setLoading(false);
        });
        recovery.current = attempt;
        return attempt;
    }, [hasFirebase, applySignedOut, completeSession]);

    // Initialize the single Firebase identity listener.
    useEffect(() => {
        if (!hasFirebase) {
            // Fail closed: no Firebase configuration means no verified identity
            // can exist. The auth PANES still render (validation stays usable),
            // and credential operations report the missing configuration.
            applySignedOut();
            setLoading(false);
            return;
        }

        if (!getFirebaseAuth()) {
            // Configuration is present but the SDK could not initialize. Fail
            // closed and let the user retry rather than silently pretending to
            // be signed out or signed in.
            setError('Firebase Authentication failed to initialize. Check the Firebase client configuration and reload.');
            setStatus('error');
            setLoading(false);
            return;
        }

        let active = true;
        void checkRedirectAuth().catch((err: unknown) => {
            if (active) setError(mapFirebaseError(err));
        });

        const unsubscribe = subscribeToAuthState((fbUser) => {
            if (!fbUser) {
                pendingSync.current = null;
                applySignedOut();
                setLoading(false);
                return;
            }

            void completeSession(fbUser).finally(() => {
                if (active && getFirebaseAuth()?.currentUser?.uid === fbUser.uid) setLoading(false);
            });
        });

        const onUnauthorized = () => {
            void refresh();
        };
        window.addEventListener('azemax:unauthorized', onUnauthorized);

        return () => {
            active = false;
            unsubscribe?.();
            window.removeEventListener('azemax:unauthorized', onUnauthorized);
        };
    }, [hasFirebase, completeSession, applySignedOut, refresh]);

    const runCredentialOp = useCallback(async (
        op: () => Promise<{ ok: boolean; status: AuthStatus; fbUser?: FirebaseUser | null }>,
    ): Promise<AuthResult> => {
        if (authOpRef.current) return { ok: false, status: 'unauthenticated' };
        authOpRef.current = true;
        setError(null);
        setLoading(true);
        try {
            const result = await op();
            return { ok: result.ok, status: result.status };
        } finally {
            setLoading(false);
            authOpRef.current = false;
        }
    }, []);

    const login = useCallback((email: string, pass: string): Promise<AuthResult> => {
        if (!hasFirebase) {
            setError(FIREBASE_NOT_CONFIGURED_MESSAGE);
            return Promise.resolve({ ok: false, status: 'unauthenticated' });
        }
        return runCredentialOp(async () => {
            try {
                const cred = await signInWithEmail(email, pass);
                if (!cred.user) return { ok: false, status: 'unauthenticated' as AuthStatus };
                const nextStatus = await completeSession(cred.user);
                return { ok: nextStatus === 'authenticated' || nextStatus === 'verification-required', status: nextStatus };
            } catch (err: unknown) {
                setError(mapFirebaseError(err));
                return { ok: false, status: 'unauthenticated' as AuthStatus };
            }
        });
    }, [hasFirebase, runCredentialOp, completeSession]);

    const signup = useCallback((email: string, pass: string, displayName?: string): Promise<AuthResult> => {
        if (!hasFirebase) {
            setError(FIREBASE_NOT_CONFIGURED_MESSAGE);
            return Promise.resolve({ ok: false, status: 'unauthenticated' });
        }
        return runCredentialOp(async () => {
            try {
                const outcome = await signUpWithEmail(email, pass, displayName);
                if (!outcome.user) return { ok: false, status: 'unauthenticated' as AuthStatus };
                const nextStatus = await completeSession(outcome.user);
                if (nextStatus !== 'authenticated' && nextStatus !== 'verification-required') {
                    return { ok: false, status: nextStatus };
                }
                if (!outcome.verificationSent) {
                    setError(
                        outcome.verificationError ||
                        'Account created, but the verification email could not be sent. Use "Resend verification email" to try again.',
                    );
                }
                return { ok: true, status: nextStatus };
            } catch (err: unknown) {
                setError(mapFirebaseError(err));
                return { ok: false, status: 'unauthenticated' as AuthStatus };
            }
        });
    }, [hasFirebase, runCredentialOp, completeSession]);

    const loginWithGoogle = useCallback((): Promise<AuthResult> => {
        if (!hasFirebase) {
            setError(FIREBASE_NOT_CONFIGURED_MESSAGE);
            return Promise.resolve({ ok: false, status: 'unauthenticated' });
        }
        return runCredentialOp(async () => {
            try {
                const cred = await signInWithGoogle();
                if (!cred?.user) return { ok: false, status: 'unauthenticated' as AuthStatus };
                const nextStatus = await completeSession(cred.user);
                return { ok: nextStatus === 'authenticated' || nextStatus === 'verification-required', status: nextStatus };
            } catch (err: unknown) {
                setError(mapFirebaseError(err));
                return { ok: false, status: 'unauthenticated' as AuthStatus };
            }
        });
    }, [hasFirebase, runCredentialOp, completeSession]);

    const sendPasswordResetEmailAction = useCallback(async (email: string): Promise<void> => {
        setError(null);
        if (!hasFirebase) {
            throw new Error(FIREBASE_NOT_CONFIGURED_MESSAGE);
        }
        try {
            await sendPasswordReset(email);
        } catch (err: unknown) {
            const code = (err as { code?: string })?.code;
            // Never reveal whether an account exists.
            if (code === 'auth/user-not-found') return;
            if (code === 'auth/invalid-email') {
                throw new Error('Please enter a valid email address.');
            }
            // Transport / configuration / throttling failures ARE actionable —
            // the user should be able to retry rather than wait for a message
            // that will never arrive.
            throw new Error(mapFirebaseError(err));
        }
    }, [hasFirebase]);

    const resendVerificationAction = useCallback(async (): Promise<void> => {
        if (!firebaseUser) throw new Error('No user is currently pending verification.');
        setError(null);
        try {
            await resendVerificationEmail(firebaseUser);
        } catch (err: unknown) {
            setError(mapFirebaseError(err));
            throw err;
        }
    }, [firebaseUser]);

    const checkVerificationAction = useCallback(async (): Promise<boolean> => {
        if (!firebaseUser) return false;
        try {
            await reloadFirebaseUser(firebaseUser);
            if (getFirebaseAuth()?.currentUser?.uid !== firebaseUser.uid) return false;
            return firebaseUser.emailVerified && (await completeSession(firebaseUser, true)) === 'authenticated';
        } catch (err) {
            console.warn('[Auth] Check verification failed:', err);
            return false;
        }
    }, [firebaseUser, completeSession]);

    const logout = useCallback(async () => {
        setLoading(true);
        try {
            if (hasFirebase) {
                await signOutFirebase().catch(() => {});
            }
            // The backend holds no session; sign-out is a Firebase client
            // operation. The call is an acknowledgement only.
            await request('/auth/logout').catch(() => {});
        } finally {
            applySignedOut();
            setLoading(false);
        }
    }, [hasFirebase, applySignedOut]);

    const clearError = useCallback(() => setError(null), []);

    const value: AuthContextValue = {
        user,
        firebaseUser,
        status,
        loading,
        error,
        isFirebaseConfigured: hasFirebase,
        login,
        signup,
        loginWithGoogle,
        logout,
        refresh,
        sendPasswordResetEmail: sendPasswordResetEmailAction,
        resendVerification: resendVerificationAction,
        checkVerification: checkVerificationAction,
        clearError,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
});

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}

/**
 * Non-throwing variant for providers that may be rendered in isolation by
 * unit tests/tools (ProjectProvider, SettingsProvider). In the real app the
 * AuthProvider always wraps them, so this always returns the live context.
 */
export function useAuthOptional(): AuthContextValue | null {
    return useContext(AuthContext);
}
