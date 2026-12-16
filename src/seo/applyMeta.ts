/**
 * Client-side metadata synchronization.
 *
 * The build-time prerenderer writes the correct tags for every public route.
 * This module keeps those tags correct when the SPA changes routes without a
 * full reload (for example /privacy -> /terms, or landing -> sign in).
 *
 * Rules:
 *  - Public pages get a self-referencing canonical and index,follow.
 *  - Authenticated/auth surfaces get noindex,nofollow and NO canonical, so a
 *    private URL is never consolidated into a public one.
 *  - Unknown paths are treated as 404 and are not indexable.
 */

import { buildStructuredData } from './structuredData';
import {
    absoluteUrl,
    getPrivatePage,
    getPublicPage,
    NOT_FOUND_PAGE,
    SITE,
    SITE_THEMES,
    type PrivatePage,
    type PublicPage,
} from './site';

const ROUTE_SCHEMA_SELECTOR = 'script[data-az-route-schema]';

type MetaAttribute = 'name' | 'property';

function upsertMeta(attribute: MetaAttribute, key: string, content: string): void {
    if (typeof document === 'undefined') return;
    const selector = `meta[${attribute}="${key}"]`;
    const existing = document.head.querySelector<HTMLMetaElement>(selector);
    if (existing) {
        existing.setAttribute('content', content);
        return;
    }
    const el = document.createElement('meta');
    el.setAttribute(attribute, key);
    el.setAttribute('content', content);
    document.head.appendChild(el);
}

function removeMeta(attribute: MetaAttribute, key: string): void {
    if (typeof document === 'undefined') return;
    document.head.querySelectorAll(`meta[${attribute}="${key}"]`).forEach((el) => el.remove());
}

function applyTheme(theme: keyof typeof SITE_THEMES): void {
    upsertMeta('name', 'theme-color', SITE_THEMES[theme].color);
    upsertMeta('name', 'color-scheme', SITE_THEMES[theme].scheme);
}

function upsertCanonical(href: string | null): void {
    if (typeof document === 'undefined') return;
    const links = document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]');
    if (!href) {
        links.forEach((el) => el.remove());
        return;
    }
    const first = links[0];
    if (first) {
        first.setAttribute('href', href);
        links.forEach((el, index) => {
            if (index > 0) el.remove();
        });
        return;
    }
    const link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', href);
    document.head.appendChild(link);
}

function replaceRouteSchema(schema: Record<string, unknown> | null): void {
    if (typeof document === 'undefined') return;
    const existing = document.head.querySelector<HTMLScriptElement>(ROUTE_SCHEMA_SELECTOR);
    if (!schema) {
        existing?.remove();
        return;
    }
    const script = existing ?? document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.setAttribute('data-az-route-schema', '');
    script.textContent = JSON.stringify(schema);
    if (!existing) document.head.appendChild(script);
}

function imageMimeType(path: string): string {
    return /\.jpe?g$/i.test(path) ? 'image/jpeg' : 'image/png';
}

function applyOpenGraph(page: {
    title: string;
    description: string;
    ogType: string;
    canonical: string | null;
    ogImage?: string;
    ogImageAlt?: string;
}): void {
    const image = `${SITE.origin}${page.ogImage ?? SITE.ogImagePath}`;
    const imageAlt = page.ogImageAlt ?? SITE.ogImageAlt;
    upsertMeta('property', 'og:title', page.title);
    upsertMeta('property', 'og:description', page.description);
    upsertMeta('property', 'og:type', page.ogType);
    upsertMeta('property', 'og:site_name', SITE.name);
    upsertMeta('property', 'og:locale', SITE.locale);
    upsertMeta('property', 'og:image', image);
    upsertMeta('property', 'og:image:type', imageMimeType(page.ogImage ?? SITE.ogImagePath));
    upsertMeta('property', 'og:image:width', String(SITE.ogImageWidth));
    upsertMeta('property', 'og:image:height', String(SITE.ogImageHeight));
    upsertMeta('property', 'og:image:alt', imageAlt);

    if (page.canonical) {
        upsertMeta('property', 'og:url', page.canonical);
    } else {
        removeMeta('property', 'og:url');
    }

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', page.title);
    upsertMeta('name', 'twitter:description', page.description);
    upsertMeta('name', 'twitter:image', image);
    upsertMeta('name', 'twitter:image:alt', imageAlt);
}

function applyPublic(page: PublicPage): void {
    const canonical = absoluteUrl(page.path);
    document.title = page.title;
    applyTheme('dark');
    upsertMeta('name', 'description', page.description);
    upsertMeta(
        'name',
        'robots',
        'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    );
    upsertCanonical(canonical);
    applyOpenGraph({
        title: page.title,
        description: page.description,
        ogType: page.ogType,
        canonical,
        ogImage: page.ogImage,
        ogImageAlt: page.ogImageAlt,
    });
    if (page.ogType === 'article') {
        upsertMeta('property', 'article:modified_time', page.lastmod);
        if (page.publishedDate) {
            upsertMeta('property', 'article:published_time', page.publishedDate);
        } else {
            removeMeta('property', 'article:published_time');
        }
    } else {
        removeMeta('property', 'article:modified_time');
        removeMeta('property', 'article:published_time');
    }
    replaceRouteSchema(buildStructuredData(page));
}

function applyPrivate(page: PrivatePage): void {
    document.title = page.title;
    applyTheme('dark');
    upsertMeta('name', 'description', page.description);
    upsertMeta('name', 'robots', 'noindex, nofollow, noarchive');
    upsertCanonical(null);
    removeMeta('property', 'article:modified_time');
    removeMeta('property', 'article:published_time');
    applyOpenGraph({
        title: page.title,
        description: page.description,
        ogType: 'website',
        canonical: null,
    });
    replaceRouteSchema(null);
}

function applyNotFound(): void {
    const { title, description } = NOT_FOUND_PAGE;
    document.title = title;
    applyTheme('light');
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', 'noindex, nofollow, noarchive');
    upsertCanonical(null);
    removeMeta('property', 'article:modified_time');
    removeMeta('property', 'article:published_time');
    applyOpenGraph({
        title,
        description,
        ogType: 'website',
        canonical: null,
    });
    replaceRouteSchema(null);
}

/** Apply the correct metadata for a pathname. Safe to call on every route change. */
export function applyRouteMeta(pathname: string): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const publicPage = getPublicPage(pathname);
    if (publicPage) {
        applyPublic(publicPage);
        return;
    }

    const privatePage = getPrivatePage(pathname);
    if (privatePage) {
        applyPrivate(privatePage);
        return;
    }

    applyNotFound();
}
