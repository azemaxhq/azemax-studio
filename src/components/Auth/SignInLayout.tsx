import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BRAND } from '../../core/branding';
import { BlueprintBackground } from '../Public/BlueprintBackground';
import { LEGAL_PATHS } from '../Legal/legalMeta';
import './SignIn.css';

interface SignInLayoutProps {
    children: ReactNode;
    headline: string;
    subheadline: string;
}

export function SignInLayout({ children, headline, subheadline }: SignInLayoutProps) {
    return (
        <div className="az-auth az-sign-in">
            <BlueprintBackground tone="hero" />
            <aside className="az-sign-in-brand-panel">
                <div className="az-sign-in-brand-copy">
                    <p>{headline}</p>
                    <p>{subheadline}</p>
                </div>
                <a className="az-sign-in-product" href="/features">
                    Explore Studio <ArrowUpRight size={15} aria-hidden="true" />
                </a>
            </aside>
            <div className="az-sign-in-column">
                <header className="az-sign-in-header">
                    <a href="/" className="az-sign-in-brand">
                        <img src={BRAND.logoSrc} alt="" width={28} height={28} />
                        Azemax Studio
                    </a>
                </header>
                <main className="az-sign-in-main">
                    <div className="az-sign-in-form-panel">{children}</div>
                </main>
                <footer className="az-sign-in-footer">
                    <nav aria-label="Legal and support">
                        <a href={LEGAL_PATHS.privacy}>Privacy</a>
                        <a href={LEGAL_PATHS.terms}>Terms</a>
                        <a href="https://www.azemax.com/contact">Support</a>
                    </nav>
                </footer>
            </div>
        </div>
    );
}
