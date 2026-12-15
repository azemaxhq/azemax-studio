import { createElement, useEffect } from 'react';
import './BlueprintBackground.css';

const motionScript = '/studio-blueprint.js';

export function BlueprintBackground({ tone = 'quiet' }: { tone?: 'hero' | 'quiet' | 'static' }) {
    useEffect(() => {
        // Prerendered content loads this helper directly. Load it on demand
        // when the app mounts a page that uses this background.
        if (tone === 'static' || document.querySelector(`script[src="${motionScript}"]`)) return;
        const script = document.createElement('script');
        script.src = motionScript;
        document.head.append(script);
    }, [tone]);

    return createElement(
        'studio-blueprint',
        {
            className: 'az-blueprint',
            'aria-hidden': 'true',
            'data-tone': tone,
            'data-blueprint-motion': tone !== 'static' ? '' : undefined,
        },
        <span className="az-blueprint-light" />,
        <span className="az-blueprint-grid" />,
    );
}
