import type { ReactNode } from 'react';
import { useAuth } from '../../context/AuthContext';
import { LoginPage } from './LoginPage';
import { VerifyEmailPage } from './VerifyEmailPage';
import { AuthRecovery } from './AuthRecovery';
import { AzemaxLogo } from '../UI/AzemaxLogo';
import { navigate } from '../../utils/appRouter';

/**
 * Authentication gate for the /app workspace.
 *
 * Firebase Authentication is the sole identity provider and there is no guest
 * or anonymous mode: the workspace renders ONLY for a signed-in user whose
 * email the provider has verified. Every other state is handled explicitly —
 *
 *  - initializing  → branded spinner (never a flash of the login form)
 *  - error         → fail-closed panel with a retry action
 *  - verification  → the verification pane (resend / re-check / sign out)
 *  - unauthenticated → the sign-in pane
 *  - authenticated → the workspace
 *
 * This is a UX gate only. The real boundary is the backend, which verifies the
 * Firebase ID token on every request and rejects unauthenticated/unverified
 * callers (401/403) regardless of what the client renders.
 */
export function AuthGate({ children }: { children: ReactNode }) {
    const { user, status } = useAuth();

    // Keep the form mounted while submitting so it can show the provider result.
    if (status === 'initializing') return <GateSpinner />;

    if (status === 'error') return <AuthRecovery />;

    if (status === 'verification-required' || (user && !user.emailVerified)) {
        return <VerifyEmailPage onNavigate={navigate} redirectUrl="/app" />;
    }

    if (user) return <>{children}</>;

    return <LoginPage onNavigate={navigate} redirectUrl="/app" />;
}

/** Branded full-viewport spinner shown while auth state settles. */
function GateSpinner() {
    return (
        <div
            className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[var(--az-bg)]"
            role="status"
            aria-live="polite"
            aria-label="Loading"
        >
            <AzemaxLogo size={34} />
            <div className="flex items-center gap-2.5">
                <span className="az-spinner" aria-hidden="true" />
                <p className="text-[13px] text-[var(--az-text-muted)]">Securing your session…</p>
            </div>
        </div>
    );
}
