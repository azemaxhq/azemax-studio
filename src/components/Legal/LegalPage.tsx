import { LandingFooter } from '../Landing/Footer/LandingFooter';
import React, { useEffect, useLayoutEffect, useMemo } from 'react';
import { LandingNav } from '../Landing/Navigation/LandingNav';
import { navigate } from '../../utils/appRouter';
import { applyRouteMeta } from '../../seo/applyMeta';
import {
    LEGAL,
    LEGAL_PATHS,
    type LegalBlock,
    type LegalBullet,
    type LegalDocument,
    type LegalSection,
} from './legalMeta';
import { legalDocumentForPath } from './legalContent';
import { Mail } from 'lucide-react';
import { BlueprintBackground } from '../Public/BlueprintBackground';
import { PageContents } from '../Public/PageContents';

/* ------------------------------------------------------------------ *
 * Inline markup renderer
 * Supports **bold**, `code`, and [label](href). Internal hrefs (starting
 * with "/") navigate without a full reload through the app router.
 * ------------------------------------------------------------------ */

const INLINE_PATTERN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|`[^`]+`)/g;

function SmartLink({ href, children }: { href: string; children: React.ReactNode }) {
    const isInternal = href.startsWith('/');
    if (isInternal) {
        return (
            <a
                href={href}
                onClick={(e) => {
                    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    navigate(href);
                }}
                className="az-public-text-link"
            >
                {children}
            </a>
        );
    }
    const isMail = href.startsWith('mailto:') || href.startsWith('tel:');
    return (
        <a
            href={href}
            {...(isMail ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
            className="az-public-text-link"
        >
            {children}
        </a>
    );
}

function InlineText({ text }: { text: string }) {
    const nodes = useMemo(() => {
        const out: React.ReactNode[] = [];
        const re = new RegExp(INLINE_PATTERN.source, 'g');
        let last = 0;
        let key = 0;
        let match: RegExpExecArray | null;
        while ((match = re.exec(text)) !== null) {
            if (match.index > last) out.push(text.slice(last, match.index));
            const token = match[0];
            if (token.startsWith('**') && token.endsWith('**')) {
                out.push(
                    <strong key={key++} className="font-semibold text-[var(--az-text)]">
                        {token.slice(2, -2)}
                    </strong>,
                );
            } else if (token.startsWith('`') && token.endsWith('`')) {
                out.push(
                    <code
                        key={key++}
                        className="rounded border border-[var(--az-border-subtle)] bg-[var(--az-surface-input)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--az-text-secondary)]"
                    >
                        {token.slice(1, -1)}
                    </code>,
                );
            } else {
                const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
                if (link) {
                    out.push(
                        <SmartLink key={key++} href={link[2]}>
                            {link[1]}
                        </SmartLink>,
                    );
                } else {
                    out.push(token);
                }
            }
            last = match.index + token.length;
        }
        if (last < text.length) out.push(text.slice(last));
        return out;
    }, [text]);

    return <>{nodes}</>;
}

/* ------------------------------------------------------------------ *
 * Blocks
 * ------------------------------------------------------------------ */

function Block({ block }: { block: LegalBlock }) {
    if (block.kind === 'p') {
        return (
            <p className="text-[15px] leading-[1.75] text-[var(--az-text-secondary)]">
                <InlineText text={block.text} />
            </p>
        );
    }

    if (block.kind === 'list') {
        const Tag = block.ordered ? 'ol' : 'ul';
        return (
            <Tag className="list-none space-y-2.5 pl-0">
                {block.items.map((item, index) => {
                    const bullet: LegalBullet = typeof item === 'string' ? { text: item } : item;
                    return (
                        <li key={index} className="flex gap-3 text-[15px] leading-[1.75] text-[var(--az-text-secondary)]">
                            {block.ordered ? (
                                <span className="mt-[2px] w-4 shrink-0 text-right font-mono text-[13px] text-[var(--az-text-faint)]">
                                    {typeof item === 'string' ? `${index + 1}.` : null}
                                </span>
                            ) : (
                                <span
                                    aria-hidden="true"
                                    className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--az-accent)]/60"
                                />
                            )}
                            <span className="min-w-0">
                                {bullet.term ? (
                                    <strong className="font-semibold text-[var(--az-text)]">{bullet.term}: </strong>
                                ) : null}
                                <InlineText text={bullet.text} />
                            </span>
                        </li>
                    );
                })}
            </Tag>
        );
    }

    // note / callout
    const warn = block.tone === 'warn';
    return (
        <div
            className={`rounded-[var(--az-radius-md)] border-l-2 px-4 py-3.5 ${
                warn
                    ? 'border-[var(--az-warning)] bg-[var(--az-warning-soft)]'
                    : 'border-[var(--az-accent)] bg-[var(--az-accent-soft-subtle)]'
            }`}
        >
            <p className="text-[13.5px] leading-[1.7] text-[var(--az-text-secondary)]">
                <InlineText text={block.text} />
            </p>
        </div>
    );
}

function Section({ section }: { section: LegalSection }) {
    return (
        <section id={section.id} aria-labelledby={`${section.id}-heading`}>
            <h2
                id={`${section.id}-heading`}
                className="az-public-section-title"
            >
                {section.title}
            </h2>
            <div className="mt-4 space-y-4">
                {section.blocks.map((block, index) => (
                    <Block key={index} block={block} />
                ))}
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ *
 * Chrome: header, table of contents, footer
 * ------------------------------------------------------------------ */

const OTHER_DOC_LABEL: Record<LegalDocument['kind'], string> = {
    privacy: 'Terms of Service',
    terms: 'Privacy Policy',
};

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

/**
 * Public legal document page. Rendered for `/privacy` and `/terms` OUTSIDE the
 * AuthProvider and AuthGate, so it is reachable by anyone (including signed-out
 * visitors and automated reviewers) and works on direct navigation or refresh.
 */
export const LegalPage: React.FC<{ path: string }> = ({ path }) => {
    const doc = useMemo(() => legalDocumentForPath(path) ?? null, [path]);

    // The IDE shell locks page scroll (body overflow:hidden, #root 100dvh).
    // Legal pages are long documents, so opt into normal document scrolling
    // while mounted and restore the shell on unmount.
    useLayoutEffect(() => {
        const html = document.documentElement;
        html.classList.add('az-doc-active');
        return () => html.classList.remove('az-doc-active');
    }, []);

    // The shared SEO registry owns titles, canonicals, robots, Open Graph, and
    // the route JSON-LD for every public page, including legal documents.
    useEffect(() => {
        applyRouteMeta(path);
        // Land on the hero on direct navigation, but respect an explicit anchor.
        if (!window.location.hash) window.scrollTo(0, 0);
    }, [path]);

    if (!doc) return null;

    return (
        <div className="az-public-site az-legal-root">
            <a href="#legal-main" className="az-public-skip">Skip to content</a>
            <LandingNav path={path} />

            <main id="legal-main" tabIndex={-1} className="az-public-width az-public-content az-legal-content">
                <header className="az-public-page-hero">
                    <BlueprintBackground tone="static" />
                    <h1 className="az-public-page-title">{doc.title}</h1>
                    <p className="az-public-page-intro">{doc.intro}</p>

                    <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-[12.5px]">
                        <div className="flex items-center gap-2">
                            <dt className="text-[var(--az-text-muted)]">Effective date</dt>
                            <dd className="font-medium text-[var(--az-text-secondary)]">{doc.effectiveDate}</dd>
                        </div>
                        <div className="flex items-center gap-2">
                            <dt className="text-[var(--az-text-muted)]">Last updated</dt>
                            <dd className="font-medium text-[var(--az-text-secondary)]">{doc.lastUpdated}</dd>
                        </div>
                        <div className="flex items-center gap-2">
                            <dt className="text-[var(--az-text-muted)]">Version</dt>
                            <dd className="font-medium text-[var(--az-text-secondary)]">{doc.version}</dd>
                        </div>
                    </dl>

                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
                        <a href={LEGAL_PATHS[doc.kind === 'privacy' ? 'terms' : 'privacy']} className="az-public-inline-link">
                            {OTHER_DOC_LABEL[doc.kind]}
                        </a>
                        <a href={`mailto:${LEGAL.supportEmail}`} className="az-public-inline-link">
                            <Mail size={15} aria-hidden="true" />
                            {LEGAL.supportEmail}
                        </a>
                    </div>
                </header>

                <div className="az-legal-layout">
                    <PageContents
                        label={`Contents of the ${doc.title}`}
                        links={doc.sections.map((section) => ({ href: `#${section.id}`, label: section.title }))}
                    />
                    <article className="az-legal-article space-y-10">
                        {doc.sections.map((section) => (
                            <Section key={section.id} section={section} />
                        ))}
                    </article>
                </div>

                <div className="mt-14 rounded-[var(--az-radius-lg)] border border-[var(--az-border)] bg-[var(--az-surface)] p-6">
                    <p className="text-[13.5px] leading-relaxed text-[var(--az-text-muted)]">
                        This document describes how {LEGAL.operator} actually operates. It is provided for
                        transparency and is not legal advice. Questions or requests? Email{' '}
                        <a
                            href={`mailto:${LEGAL.supportEmail}`}
                            className="az-ring rounded font-medium text-[var(--az-accent)] underline decoration-[var(--az-accent)]/40 underline-offset-2 hover:text-[var(--az-accent-hover)]"
                        >
                            {LEGAL.supportEmail}
                        </a>
                        .
                    </p>
                </div>
            </main>

            <LandingFooter />
        </div>
    );
};
