import { ChevronDown } from 'lucide-react';

interface ContentsLink {
    href: string;
    label: string;
}

export function PageContents({ label, links }: { label: string; links: readonly ContentsLink[] }) {
    const list = (
        <ul className="az-contents-links">
            {links.map(({ href, label }) => <li key={href}><a href={href}>{label}</a></li>)}
        </ul>
    );

    return (
        <>
            <nav className="az-contents-desktop" aria-label={label}>
                <p>{label}</p>
                {list}
            </nav>
            <details className="az-contents-mobile">
                <summary>{label}<ChevronDown size={17} aria-hidden="true" /></summary>
                <nav aria-label={label}>{list}</nav>
            </details>
        </>
    );
}
