import React, { memo } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { PlanetCanvas } from '../Planet/PlanetCanvas';

interface HeroProps {
  onEnterWorkspace: () => void;
}

export const Hero: React.FC<HeroProps> = memo(({ onEnterWorkspace }) => (
  <section aria-labelledby="studio-title" className="az-home-hero">
    <PlanetCanvas animateRim className="az-home-planet" />
    <div className="az-home-orbits" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
    <div className="az-public-width az-home-hero-inner">
      <p className="az-home-beta"><span aria-hidden="true" /> Studio is in public beta</p>
      <h1 id="studio-title" className="az-home-title">A browser-based <span>AI code editor.</span></h1>
      <div className="az-home-lead">
        <p>Edit your project files, work with an AI assistant, and run supported code from the same browser workspace.</p>
        <div className="az-home-actions">
          <a href="/app" id="hero-primary-cta" className="az-public-button az-public-button-primary"
            onClick={(event) => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onEnterWorkspace();
            }}>
            Open Studio <ArrowRight size={15} aria-hidden="true" />
          </a>
          <a href="/docs#quick-start" className="az-public-button az-public-button-secondary">Quickstart</a>
        </div>
        <p className="az-home-note">Desktop browser recommended. Account required.</p>
      </div>
    </div>
    <a href="#overview" className="az-home-scroll">
      See the workflow <ArrowDown size={16} aria-hidden="true" />
    </a>
  </section>
));

Hero.displayName = 'Hero';
