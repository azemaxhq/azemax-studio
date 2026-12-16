if ('IntersectionObserver' in window && 'customElements' in window && !customElements.get('studio-blueprint')) {
    customElements.define('studio-blueprint', class extends HTMLElement {
        connectedCallback() {
            if (!this.hasAttribute('data-blueprint-motion')) return;

            const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
            let visible = false;
            const update = () => {
                const active = visible && !document.hidden && !motion.matches;
                this.toggleAttribute('data-blueprint-visible', active);
            };

            const observer = new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
                update();
            });
            observer.observe(this);
            motion.addEventListener('change', update);
            document.addEventListener('visibilitychange', update);

            this.stopObserving = () => {
                observer.disconnect();
                motion.removeEventListener('change', update);
                document.removeEventListener('visibilitychange', update);
                this.removeAttribute('data-blueprint-visible');
            };
        }

        disconnectedCallback() {
            this.stopObserving?.();
        }
    });
}
