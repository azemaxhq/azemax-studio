import React, { useEffect } from 'react';
import { LandingNav } from '../Landing/Navigation/LandingNav';
import { LandingFooter } from '../Landing/Footer/LandingFooter';

interface PublicShellProps {
    children: React.ReactNode;
    /** Visible breadcrumb label; omit on the home page. */
    breadcrumb?: string;
    /** Optional intermediate breadcrumb for nested pages. */
    breadcrumbParent?: { label: string; href: string };
    /** Path used to mark the active nav item. */
    path?: string;
}

export function usePublicPageScroll(): void {
    useEffect(() => {
        const html = document.documentElement;
        html.classList.add('az-doc-active');
        return () => html.classList.remove('az-doc-active');
    }, []);
}

export const PublicShell: React.FC<PublicShellProps> = ({
    children,
    breadcrumb,
    breadcrumbParent,
    path = '',
}) => {
    return (
        <div className="az-public-site">
            <a href="#public-main" className="az-public-skip">Skip to content</a>
            <LandingNav path={path || '/404'} />
            <main id="public-main" tabIndex={-1} className="az-public-width az-public-content">
                {breadcrumb ? (
                    <nav aria-label="Breadcrumb" className="az-public-breadcrumb">
                        <ol className="flex flex-wrap items-center gap-2">
                            <li>
                                <a href="/" className="rounded transition-colors hover:text-[var(--az-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--az-accent)]/50">
                                    Home
                                </a>
                            </li>
                            <li aria-hidden="true" className="text-[var(--az-text-faint)]">
                                /
                            </li>
                            {breadcrumbParent ? (
                                <>
                                    <li>
                                        <a
                                            href={breadcrumbParent.href}
                                            className="rounded transition-colors hover:text-[var(--az-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--az-accent)]/50"
                                        >
                                            {breadcrumbParent.label}
                                        </a>
                                    </li>
                                    <li aria-hidden="true" className="text-[var(--az-text-faint)]">
                                        /
                                    </li>
                                </>
                            ) : null}
                            <li aria-current="page" className="text-[var(--az-text-secondary)]">
                                {breadcrumb}
                            </li>
                        </ol>
                    </nav>
                ) : null}
                {children}
            </main>

            <LandingFooter />
        </div>
    );
};
