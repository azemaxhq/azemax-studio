import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { popup, redirect, redirectResult, getAuth } = vi.hoisted(() => ({
    popup: vi.fn(),
    redirect: vi.fn(),
    redirectResult: vi.fn(),
    getAuth: vi.fn(),
}));

vi.mock('firebase/app', () => ({ getApps: () => [], initializeApp: () => ({}) }));
vi.mock('firebase/auth', async (importOriginal) => ({
    ...await importOriginal<typeof import('firebase/auth')>(),
    getAuth,
    signInWithPopup: popup,
    signInWithRedirect: redirect,
    getRedirectResult: redirectResult,
}));

beforeEach(() => {
    vi.resetModules();
    vi.resetAllMocks();
    vi.stubEnv('VITE_FIREBASE_API_KEY', 'test-web-config');
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'studio-auth-test');
    vi.stubGlobal('window', { location: { host: 'studio.azemax.com' } });
});

afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
});

describe('Studio Google sign-in', () => {
    it('returns the popup credential', async () => {
        getAuth.mockReturnValue({ app: { options: { authDomain: 'auth.azemax.com' } } });
        const credential = { user: { uid: 'sample-user' } };
        popup.mockResolvedValue(credential);
        const { signInWithGoogle } = await import('../src/core/auth/firebase');
        await expect(signInWithGoogle()).resolves.toBe(credential);
        expect(redirect).not.toHaveBeenCalled();
    });

    it('shows a retry message when a cross-origin popup is blocked', async () => {
        getAuth.mockReturnValue({ app: { options: { authDomain: 'auth.azemax.com' } } });
        const blocked = { code: 'auth/popup-blocked' };
        popup.mockRejectedValue(blocked);
        const { signInWithGoogle, mapFirebaseError } = await import('../src/core/auth/firebase');
        await expect(signInWithGoogle()).rejects.toBe(blocked);
        expect(mapFirebaseError(blocked)).toContain('allow popups');
        expect(redirect).not.toHaveBeenCalled();
    });

    it('uses the redirect fallback with a same-origin helper', async () => {
        getAuth.mockReturnValue({ app: { options: { authDomain: 'studio.azemax.com' } } });
        popup.mockRejectedValue({ code: 'auth/popup-blocked' });
        redirect.mockResolvedValue(undefined);
        const { signInWithGoogle } = await import('../src/core/auth/firebase');
        await expect(signInWithGoogle()).resolves.toBeNull();
        expect(redirect).toHaveBeenCalledOnce();
    });

    it('propagates a failed redirect for the sign-in page to display', async () => {
        getAuth.mockReturnValue({});
        const unauthorized = { code: 'auth/unauthorized-domain' };
        redirectResult.mockRejectedValue(unauthorized);
        const { checkRedirectAuth, mapFirebaseError } = await import('../src/core/auth/firebase');
        await expect(checkRedirectAuth()).rejects.toBe(unauthorized);
        expect(mapFirebaseError(unauthorized)).toContain('studio.azemax.com');
    });
});
