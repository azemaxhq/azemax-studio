import { useAuth } from '../../context/AuthContext';
import { AuthButton } from './primitives';
import { AzemaxLogo } from '../UI/AzemaxLogo';

export function AuthRecovery() {
    const { error, loading, refresh, logout, firebaseUser } = useAuth();

    return (
        <div className="flex h-full w-full items-center justify-center bg-[var(--az-bg)] px-6">
            <div className="w-full max-w-[420px] rounded-xl border border-[var(--az-border)] bg-[var(--az-surface)] p-6 text-center">
                <div className="mb-4 flex justify-center">
                    <AzemaxLogo size={30} />
                </div>
                <h1 className="text-base font-semibold text-[var(--az-text)]">Couldn’t connect your Studio session</h1>
                <p role="alert" className="mt-2 text-[13px] leading-relaxed text-[var(--az-text-muted)]">
                    {error || 'Studio could not finish signing you in. Please retry.'}
                </p>
                <div className="mt-6 space-y-3">
                    <AuthButton onClick={() => void refresh()} loading={loading} loadingLabel="Reconnecting…">Retry connection</AuthButton>
                    {firebaseUser ? (
                        <AuthButton variant="secondary" onClick={() => void logout()} disabled={loading}>Sign out</AuthButton>
                    ) : (
                        <AuthButton variant="secondary" onClick={() => window.location.reload()}>Reload page</AuthButton>
                    )}
                </div>
            </div>
        </div>
    );
}
