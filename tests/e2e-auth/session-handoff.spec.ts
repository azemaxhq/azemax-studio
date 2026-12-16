import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

const initialToken = randomUUID();
const refreshedToken = randomUUID();

const firebaseFixture = `
    let listener;
    let currentUser = null;
    let token = ${JSON.stringify(initialToken)};
    const googleUser = {
        uid: 'mock-google-user',
        async getIdToken(forceRefresh) {
            if (forceRefresh) token = ${JSON.stringify(refreshedToken)};
            return token;
        },
    };

    export const isFirebaseClientConfigured = () => true;
    export const getFirebaseAuth = () => ({ currentUser });
    export function subscribeToAuthState(callback) {
        listener = callback;
        queueMicrotask(() => callback(null, null));
        return () => {};
    }
    export async function signInWithGoogle() {
        currentUser = googleUser;
        listener(currentUser, token);
        return { user: currentUser };
    }
    export async function signOutFirebase() {
        currentUser = null;
        listener(null, null);
    }
    export const checkRedirectAuth = async () => null;
    export const mapFirebaseError = (error) => error.message;
    export const getCurrentIdToken = async (forceRefresh) => currentUser?.getIdToken(forceRefresh) ?? null;
    export const signInWithEmail = signInWithGoogle;
    export const signUpWithEmail = signInWithGoogle;
    export const sendPasswordReset = async () => {};
    export const resendVerificationEmail = async () => {};
    export const reloadFirebaseUser = async () => {};
`;

for (const url of ['/app', '/login?redirect=%2Fapp%2Freview']) {
    test(`Google sign-in recovers from a failed session sync on ${url}`, async ({ page }) => {
        const syncedTokens: string[] = [];
        await page.route('**/src/core/auth/firebase.ts*', (route) =>
            route.fulfill({ contentType: 'application/javascript', body: firebaseFixture }),
        );
        await page.route('**/api/**', (route) => {
            const { pathname } = new URL(route.request().url());
            if (pathname !== '/api/auth/sync') {
                return route.fulfill({ json: pathname.endsWith('/projects') ? { projects: [] } : {} });
            }
            syncedTokens.push(route.request().postDataJSON().idToken);
            return syncedTokens.length === 1
                ? route.fulfill({ status: 503, json: { error: 'Authentication provider is not configured on the server' } })
                : route.fulfill({ json: { user: { id: 'studio-user', email: 'test@example.test', emailVerified: true } } });
        });

        await page.goto(url);
        await page.getByRole('button', { name: 'Continue with Google' }).click();
        const recovery = page.getByRole('heading', { name: 'Couldn’t connect your Studio session' });
        await expect(recovery).toBeVisible();
        await expect(page.getByRole('alert')).toContainText('Authentication provider is not configured on the server');
        await expect(page.getByTestId('editor-root')).toHaveCount(0);
        expect(syncedTokens).toEqual([initialToken]);

        await page.getByRole('button', { name: 'Retry connection' }).click();
        await expect(page).toHaveURL(url === '/app' ? /\/app$/ : /\/app\/review$/);
        await expect(recovery).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Continue with Google' })).toHaveCount(0);
        expect(syncedTokens).toEqual([initialToken, refreshedToken]);
    });
}
