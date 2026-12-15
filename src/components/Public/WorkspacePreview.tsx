import { ArrowUpRight, Code2 } from 'lucide-react';

export function WorkspacePreview() {
    return (
        <figure className="az-workspace-preview">
            <a href="/img/studio-workspace-preview.webp" rel="external" className="az-workspace-frame" aria-describedby="workspace-caption">
                <span className="az-workspace-bar" aria-hidden="true">
                    <span><Code2 size={15} /> Studio workspace</span>
                    <ArrowUpRight size={17} />
                </span>
                <picture>
                    <source media="(max-width: 639px)" srcSet="/img/studio-editor-preview.webp" width={554} height={452} />
                    <img src="/img/studio-workspace-preview.webp" width={1280} height={459} decoding="async"
                        alt="Open the workspace screenshot showing a JavaScript file in the editor alongside the explorer and assistant" />
                </picture>
            </a>
            <figcaption id="workspace-caption">Editing a JavaScript file with the Studio assistant.</figcaption>
        </figure>
    );
}
