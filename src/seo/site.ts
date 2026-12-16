/**
 * Single source of truth for public URLs, titles, descriptions, and the
 * social-sharing image.
 *
 * This module is intentionally dependency-free (no React, no DOM) so the Vite
 * build-time prerenderer, the browser metadata updater, and the unit tests can
 * all read the same values. Never hard-code a public URL or page title
 * anywhere else.
 */

import { BRAND } from '../core/branding';

export const SITE_THEMES = {
    light: { color: '#fdfdfd', scheme: 'light' },
    dark: { color: '#080F1C', scheme: 'dark' },
} as const;

export const SITE = {
    origin: BRAND.website,
    url: `${BRAND.website}/`,
    name: BRAND.name,
    /** Organization name used for the company entity (the product is Azemax Studio). */
    companyName: 'Azemax',
    companyUrl: 'https://www.azemax.com/',
    publisherId: 'https://www.azemax.com/#organization',
    supportEmail: 'contact@azemax.com',
    locale: 'en_US',
    language: 'en',
    githubUrl: 'https://github.com/azemaxhq/azemax-studio',
    ogImagePath: '/img/azemax-studio-og.png',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: 'Azemax Studio browser-based AI code editor and workspace preview',
} as const;

export type PublicPageKey =
    | 'home'
    | 'features'
    | 'docs'
    | 'faq'
    | 'privacy'
    | 'terms';

export interface PublicPage {
    key: PublicPageKey;
    /** Same-origin pathname. Always the canonical form (no trailing slash). */
    path: string;
    /** Unique <title> for this route. */
    title: string;
    /** Unique meta description, written for humans (no keyword stuffing). */
    description: string;
    /** Visible page label used by breadcrumbs and the footer. */
    label: string;
    /** Optional intermediate breadcrumb entry for nested routes. */
    parent?: { label: string; path: string };
    /** ISO date used by sitemap.xml. Update when the page content changes. */
    lastmod: string;
    /** ISO date the page was first published (article pages). */
    publishedDate?: string;
    /** Include in sitemap.xml and expose index,follow. */
    indexable: boolean;
    /** Open Graph object type. */
    ogType: 'website' | 'article' | 'profile';
    /** Page-specific Open Graph image path. Falls back to SITE.ogImagePath when absent. */
    ogImage?: string;
    /** Page-specific Open Graph image alt text. Falls back to SITE.ogImageAlt when absent. */
    ogImageAlt?: string;
}

export const PUBLIC_PAGES: Record<PublicPageKey, PublicPage> = {
    home: {
        key: 'home',
        path: '/',
        title: 'Azemax Studio | Browser-Based AI Code Editor',
        description:
            'Edit project files in your browser, ask AI about your code, and run supported files in Azemax Studio’s public beta.',
        label: 'Home',
        lastmod: '2026-12-15',
        indexable: true,
        ogType: 'website',
    },
    features: {
        key: 'features',
        path: '/features',
        title: 'Features — Azemax Studio',
        description:
            'Explore Monaco editing, multi-file changes with the AI assistant, hosted runs through Wandbox, and bring-your-own-key provider options.',
        label: 'Features',
        lastmod: '2026-12-15',
        indexable: true,
        ogType: 'website',
    },
    docs: {
        key: 'docs',
        path: '/docs',
        title: 'Documentation and Quickstart — Azemax Studio',
        description:
            'Follow the Azemax Studio quickstart to create a project and run your first file, then learn to configure AI providers and troubleshoot runs.',
        label: 'Documentation',
        lastmod: '2026-12-15',
        indexable: true,
        ogType: 'website',
    },
    faq: {
        key: 'faq',
        path: '/faq',
        title: 'FAQ — Azemax Studio',
        description:
            'Find answers about Studio’s desktop browser support, beta access, API keys, live AI edits, and where your projects and prompts go.',
        label: 'FAQ',
        lastmod: '2026-12-15',
        indexable: true,
        ogType: 'website',
    },
    privacy: {
        key: 'privacy',
        path: '/privacy',
        title: 'Privacy Policy — Azemax Studio',
        description:
            'How Azemax Studio handles account data, workspace files, AI prompts, provider requests, code execution, retention, and your privacy choices.',
        label: 'Privacy Policy',
        lastmod: '2026-10-18',
        publishedDate: '2026-10-18',
        indexable: true,
        ogType: 'article',
    },
    terms: {
        key: 'terms',
        path: '/terms',
        title: 'Terms of Service — Azemax Studio',
        description:
            'The terms that govern use of Azemax Studio, including accounts, acceptable use, AI output, code execution risks, content ownership, and liability.',
        label: 'Terms of Service',
        lastmod: '2026-10-18',
        publishedDate: '2026-10-18',
        indexable: true,
        ogType: 'article',
    },
};

export const PUBLIC_PAGE_LIST: readonly PublicPage[] = Object.values(PUBLIC_PAGES);

/** Pages that must never appear in a sitemap or be indexed. */
export interface PrivatePage {
    path: string;
    title: string;
    description: string;
    /** app = authenticated workspace; auth = sign-in surface. */
    surface: 'app' | 'auth';
}

export const PRIVATE_PAGES: readonly PrivatePage[] = [
    {
        path: '/app',
        title: 'Workspace — Azemax Studio',
        description: 'The authenticated Azemax Studio development workspace.',
        surface: 'app',
    },
    {
        path: '/login',
        title: 'Sign in — Azemax Studio',
        description: 'Sign in to your Azemax Studio account.',
        surface: 'auth',
    },
    {
        path: '/signup',
        title: 'Create an account — Azemax Studio',
        description: 'Create an Azemax Studio account.',
        surface: 'auth',
    },
    {
        path: '/forgot-password',
        title: 'Reset password — Azemax Studio',
        description: 'Reset the password for your Azemax Studio account.',
        surface: 'auth',
    },
    {
        path: '/verify-email',
        title: 'Verify your email — Azemax Studio',
        description: 'Verify the email address for your Azemax Studio account.',
        surface: 'auth',
    },
    {
        path: '/auth/callback',
        title: 'Signing in — Azemax Studio',
        description: 'Completing sign-in to Azemax Studio.',
        surface: 'auth',
    },
];

export const NOT_FOUND_PAGE = {
    path: '/404',
    title: 'Page not found — Azemax Studio',
    description: 'The requested page could not be found on Azemax Studio.',
} as const;

/** Same-origin auth routes, kept in sync with appRouter.AUTH_ROUTES. */
const AUTH_PATHS = new Set<string>([
    '/login',
    '/signup',
    '/forgot-password',
    '/verify-email',
    '/auth/callback',
]);

/**
 * Normalize a pathname for routing / metadata lookup: strip trailing slashes
 * (except for the root) and ignore query strings and fragments.
 */
export function normalizePathname(pathname: string): string {
    if (typeof pathname !== 'string' || pathname.length === 0) return '/';
    let path = pathname.split(/[?#]/)[0] || '/';
    if (!path.startsWith('/')) path = `/${path}`;
    if (path.length > 1 && path.endsWith('/')) path = path.replace(/\/+$/, '');
    return path || '/';
}

export function getPublicPage(pathname: string): PublicPage | null {
    const path = normalizePathname(pathname);
    return PUBLIC_PAGE_LIST.find((page) => page.path === path) ?? null;
}

export function isContentPagePath(pathname: string): boolean {
    const page = getPublicPage(pathname);
    return page !== null && page.key !== 'home';
}

/** True for the authenticated workspace, including /app/* sub-paths. */
export function isPrivateAppPath(pathname: string): boolean {
    const path = normalizePathname(pathname);
    return path === '/app' || path.startsWith('/app/');
}

export function isPrivateAuthPath(pathname: string): boolean {
    return AUTH_PATHS.has(normalizePathname(pathname));
}

export function getPrivatePage(pathname: string): PrivatePage | null {
    const path = normalizePathname(pathname);
    if (isPrivateAppPath(path)) return PRIVATE_PAGES[0];
    return PRIVATE_PAGES.find((page) => page.path === path) ?? null;
}

export type ResolvedRoute =
    | { kind: 'public'; page: PublicPage }
    | { kind: 'private'; page: PrivatePage }
    | { kind: 'not-found' };

export function resolveRoute(pathname: string): ResolvedRoute {
    const publicPage = getPublicPage(pathname);
    if (publicPage) return { kind: 'public', page: publicPage };
    const privatePage = getPrivatePage(pathname);
    if (privatePage) return { kind: 'private', page: privatePage };
    return { kind: 'not-found' };
}

/** Canonical absolute URL for a path (no trailing slash except root). */
export function absoluteUrl(pathname: string): string {
    const path = normalizePathname(pathname);
    return path === '/' ? SITE.url : `${SITE.origin}${path}`;
}

/** Pages eligible for sitemap.xml, in a stable order. */
export function sitemapPages(): readonly PublicPage[] {
    return PUBLIC_PAGE_LIST.filter((page) => page.indexable);
}
