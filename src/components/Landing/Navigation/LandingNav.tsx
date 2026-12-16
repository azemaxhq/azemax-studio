import type { MouseEvent } from 'react';
import { ArrowRight, Github, Menu } from 'lucide-react';
import { BRAND } from '../../../core/branding';
import { STUDIO_LINKS } from '../../../content/productNavigation';
import { SITE } from '../../../seo/site';
import '../../Public/PublicTheme.css';

interface LandingNavProps {
  path?: string;
  onEnterWorkspace?: () => void;
  onSignIn?: () => void;
}

function followWorkspaceLink(event: MouseEvent<HTMLAnchorElement>, action?: () => void) {
  if (!action || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  action();
}

export function LandingNav({ path = '/', onEnterWorkspace, onSignIn }: LandingNavProps) {
  const productLinks = STUDIO_LINKS.map(({ href, label }) => (
    <a key={href} href={href} aria-current={path === href ? 'page' : undefined} className="az-public-nav-link">{label}</a>
  ));
  const signIn = (event: MouseEvent<HTMLAnchorElement>) => followWorkspaceLink(event, onSignIn);

  return (
    <header className="az-public-header">
      <div className="az-public-width az-public-header-inner">
        <a href="/" className="az-public-brand" aria-current={path === '/' ? 'page' : undefined}>
          <img src={BRAND.logoSrc} alt="" width={25} height={25} />
          Azemax Studio
        </a>
        <nav aria-label="Product pages" className="az-public-nav">
          {productLinks}
        </nav>
        <div className="az-public-header-actions">
          <a href={SITE.githubUrl} aria-label="Azemax Studio on GitHub" className="az-public-nav-link az-public-github-icon">
            <Github size={19} aria-hidden="true" />
          </a>
          <a href="/login" onClick={signIn} className="az-public-nav-link az-public-signin">Sign in</a>
          <a href="/app" onClick={(event) => followWorkspaceLink(event, onEnterWorkspace)} className="az-public-button az-public-button-primary az-public-header-cta">
            Open Studio <ArrowRight size={15} aria-hidden="true" />
          </a>
          <button type="button" popoverTarget="az-product-menu" className="az-public-menu-trigger" aria-label="Product menu">
            <Menu size={21} aria-hidden="true" />
          </button>
          <nav id="az-product-menu" popover="auto" aria-label="Mobile product pages" className="az-public-menu">
            {productLinks}
            <a href={SITE.githubUrl} className="az-public-nav-link az-public-github-row">
              <Github size={18} aria-hidden="true" /> GitHub
            </a>
            <a href="/login" onClick={signIn} className="az-public-nav-link">Sign in</a>
          </nav>
        </div>
      </div>
    </header>
  );
}
