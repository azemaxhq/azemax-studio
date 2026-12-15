import React, { memo, useLayoutEffect } from 'react';
import './Landing.css';
import { LandingNav } from './Navigation/LandingNav';
import { ProductDetails } from './Sections/ProductDetails';
import { ProductSummary } from './Sections/ProductSummary';
import { LandingFooter } from './Footer/LandingFooter';

interface LandingPageProps {
  onNavigateToApp: () => void;
  onSignIn?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = memo(({ onNavigateToApp, onSignIn }) => {
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.classList.add('az-landing-active');
    return () => html.classList.remove('az-landing-active');
  }, []);

  return (
    <div className="az-landing-root az-public-site">
      <a href="#main-content" className="az-public-skip">Skip to content</a>
      <LandingNav onEnterWorkspace={onNavigateToApp} onSignIn={onSignIn} />
      <main id="main-content" tabIndex={-1}>
        <ProductSummary onEnterWorkspace={onNavigateToApp} />
        <ProductDetails />
      </main>
      <LandingFooter />
    </div>
  );
});

LandingPage.displayName = 'LandingPage';
