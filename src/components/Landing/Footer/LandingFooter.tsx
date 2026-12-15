import { BRAND } from '../../../core/branding';
import { STUDIO_LINKS } from '../../../content/productNavigation';
import { LEGAL, LEGAL_PATHS } from '../../Legal/legalMeta';

const footerLinks = [
  ...STUDIO_LINKS,
  { href: LEGAL_PATHS.privacy, label: 'Privacy' },
  { href: LEGAL_PATHS.terms, label: 'Terms' },
  { href: 'https://www.azemax.com/', label: 'Azemax' },
  { href: 'https://www.azemax.com/contact', label: 'Contact' },
  { href: LEGAL.supportEmail ? `mailto:${LEGAL.supportEmail}` : 'https://www.azemax.com/contact', label: 'Email support' },
];

export function LandingFooter() {
  return (
    <footer className="az-public-footer">
      <div className="az-public-width az-public-footer-inner">
        <div>
          <a href="/" className="az-public-brand">
            <img src={BRAND.logoSrc} alt="" width={25} height={25} loading="lazy" />
            Azemax Studio
          </a>
          <p>{BRAND.tagline}</p>
        </div>
        <nav aria-label="Footer">
          {footerLinks.map(({ href, label }) => <a key={label} href={href}>{label}</a>)}
        </nav>
        <small>© {new Date().getFullYear()} {LEGAL.operator}</small>
      </div>
    </footer>
  );
}
